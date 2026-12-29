"""Seeded full coverage vs one missing block, plus YAML for every region."""
from pathlib import Path
import ipaddress
import json
import random
import re
import subprocess

import yaml

root = Path(__file__).resolve().parents[1]
sample = (root / 'examples/demo.conf').read_text(encoding='utf-8')
core = (root / 'src/core.js').read_text(encoding='utf-8')
regions = re.findall('..', re.search("const regions='(.*?)'", core)[1])
assert len(set(regions)) == len(regions) == 249
cases = [[sample, 'split', region] for region in regions]
rng = random.Random(777)
for width in (32, 128):
    for _ in range(250):
        nets = [ipaddress.ip_network('0.0.0.0/0' if width == 32 else '::/0')]
        for _ in range(rng.randint(2, 24)):
            nets.extend(nets.pop(rng.randrange(len(nets))).subnets())
        rng.shuffle(nets)
        # Keep a duplicate block so simply summing range lengths cannot prove coverage.
        for gap in (False, True):
            route = ','.join(map(str, nets[int(gap):] + nets[-1:]))
            if width == 128:
                route = '0.0.0.0/0,' + route
            cases.append([sample.replace('0.0.0.0/0', route), 'test', None])

js = """
const {inspect}=require('./src/core')
const cases=JSON.parse(require('fs').readFileSync(0,'utf8'))
console.log(JSON.stringify(cases.map(x=>inspect(...x))))
"""
output = subprocess.check_output(['node', '-e', js], cwd=root, input=json.dumps(cases).encode())
results = json.loads(output)
assert len(results) == len(cases)
for i, result in enumerate(results):
    n = i - len(regions)
    assert result['report']['success'] == (n < 0 or n % 2 == 0), i
    if n < 0:
        assert yaml.safe_load(result['yaml'])['rules'] == [
            f'GEOIP,{regions[i]},DIRECT', 'MATCH,WireGuard-01']
    if not result['report']['success']:
        assert result['yaml'] is None and result['report']['errors'][0]['code'] == 'E107'
print('249 split YAML and 1000 generated route cases passed')
