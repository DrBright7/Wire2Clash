from pathlib import Path
import subprocess,yaml
root=Path(__file__).resolve().parents[1]
source=(root/'examples/demo.conf').read_text()
fixtures=[(root/'examples/fixtures'/f'{name}.conf').read_text() for name in ['wg-easy-v4','split-v4','dual','split-dual']]
for mode in ['test','cn','node','split']:
    for sample in [*fixtures,source,source.replace('MTU','DNS = 1.1.1.1\nMTU'),source.replace('/32','/32, fd00::2/64').replace('0.0.0.0/0','0.0.0.0/0, ::/0')]:
        output=subprocess.check_output(['node','-e',"process.stdout.write(require('./src/core')(require('fs').readFileSync(0,'utf8'),process.argv[1],undefined,'DE').yaml)",mode],input=sample.encode(),cwd=root)
        obj=yaml.safe_load(output)
        proxy=obj['proxies'][0]
        assert proxy['port']==51820 and proxy['ip']=='10.77.0.2'
        for k in ['private-key','public-key','pre-shared-key']:
            assert proxy[k] in source
        if mode=='node': assert set(obj)=={'proxies'}
        else:
            assert obj['rules'][-1]=='MATCH,'+proxy['name']
            assert obj['ipv6']==('ipv6' in proxy)
            assert ('GEOIP,CN,DIRECT' in obj['rules'])==(mode=='cn')
            if mode=='split': assert obj['rules']==['GEOIP,DE,DIRECT','MATCH,WireGuard-01']
            if 'DNS =' in sample: assert proxy['remote-dns-resolve'] and proxy['dns']==['1.1.1.1']
print('28 YAML round trips passed')
