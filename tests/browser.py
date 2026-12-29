from pathlib import Path
import os,yaml
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
sample=(root/'examples/demo.conf').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for w,h in [(1280,850),(360,800),(390,844)]:
        ctx=browser.new_context(locale='zh-CN',viewport=dict(width=w,height=h),offline=True)
        page=ctx.new_page()
        page.set_default_timeout(3000)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
        page.goto((root/'Wire2Clash.html').as_uri())
        page.click('#lang')
        assert page.inner_text('#example')=='Try demo'
        page.click('#example')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.click('#lang')
        assert page.inner_text('#example')=='试用示例'
        assert page.is_enabled('#save'), errors
        assert '192.0.2.8' not in page.inner_text('#preview')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        # Search is only a filter. Even a unique match requires selection.
        page.click('[data-mode=split]')
        for query,code in [('中国','CN'),('cHiNa','CN'),(' cn ','CN'),('zhong guo','CN'),('zhong','CN'),
                           ('ＦＲ','FR'),('faguo','FR'),('japan','JP'),('德国','DE')]:
            page.fill('#lookup',query)
            assert page.input_value('#region')=='' and page.is_disabled('#save') and page.is_disabled('#copy')
            result=page.locator('#matches button').first
            expect(result.locator('small')).to_be_visible()
            assert result.locator('small').inner_text()==code
            result.click()
            assert page.input_value('#region')==code and page.input_value('#lookup')==''
            assert page.is_enabled('#save')
        page.click('#lang')
        assert page.input_value('#region')=='DE'
        page.fill('#lookup','zhong')
        assert page.locator('#matches button').count()>1
        page.click('#lang')
        assert page.input_value('#lookup')=='zhong' and page.is_disabled('#save')
        page.fill('#lookup','nomatch987')
        assert page.locator('#matches button').count()==0 and '无匹配' in page.inner_text('#matchCount')
        assert page.is_disabled('#save')
        page.fill('#lookup','')
        assert page.is_visible('#region') and page.locator('#region option').count()==250
        page.fill('#lookup','fr')
        page.click('#example')
        assert page.input_value('#lookup')=='' and page.input_value('#region')==''
        assert page.is_disabled('#save') and page.is_hidden('#matches')
        page.click('[data-mode=test]')
        if os.getenv('CAPTURE') and w==1280:
            page.screenshot(path=str(root/'docs/preview.png'),full_page=True)
        page.click('summary')
        assert '192.0.2.8' not in page.inner_text('#report')
        assert 'connectivity_tested' in page.inner_text('#report')
        page.click('#reveal')
        assert '192.0.2.8' in page.inner_text('#preview')
        page.click('#clear')
        assert page.is_disabled('#save')
        page.set_input_files('#file',root/'examples/demo.conf')
        page.locator('#save:enabled').wait_for()
        assert page.locator('#drop .ready').is_visible()
        page.click('#lang')
        assert 'Format checked' in page.inner_text('#label')
        assert 'Cannot connect' in page.inner_text('#status')
        page.click('#reveal')
        assert page.is_visible('#privacy')
        assert page.inner_text('#keepMasked')=='Keep hidden'
        assert page.locator('#keepMasked:focus').count()==1
        assert 'RERERERE' not in page.inner_text('#preview')
        page.keyboard.press('Escape')
        assert not page.is_visible('#privacy')
        assert 'RERERERE' not in page.inner_text('#preview')
        page.click('#reveal')
        page.click('#confirmReveal')
        assert 'RERERERE' in page.inner_text('#preview')
        page.click('#reveal')
        assert 'RERERERE' not in page.inner_text('#preview')
        for mode in ['test','split','node']:
            page.click('[data-mode='+mode+']')
            if mode=='split':
                assert page.is_disabled('#save')
                page.select_option('#region','FR')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            with page.expect_download() as d:
                page.click('#save')
            config=yaml.safe_load(d.value.path().read_bytes())
            assert config['proxies'][0]['pre-shared-key'] in sample
            if mode=='node': assert set(config)=={'proxies'}
            else:
                if mode=='split': assert config['rules'][0]=='GEOIP,FR,DIRECT'
                assert config['rules'][-1]=='MATCH,WireGuard-01'
                assert len(config['rules'])==(2 if mode=='split' else 1)
        page.set_input_files('#file',root/'examples/fixtures/split-dual.conf')
        page.click('[data-mode=test]')
        expect(page.locator("#preview")).to_contain_text("ipv6: true")
        assert 'fd00' not in page.inner_text('#preview')
        page.click('#switcher')
        page.fill('#paste',sample)
        assert page.is_enabled('#save')
        # Simulate a hidden document, then check the view on return.
        page.evaluate('''() => {
          Object.defineProperty(document,'hidden',{configurable:true,value:true})
          document.dispatchEvent(new Event('visibilitychange'))
          delete document.hidden
        }''')
        assert page.is_hidden('#paste') and page.input_value('#paste')==''
        assert page.is_enabled('#save') and 'RERERERE' not in page.inner_text('#preview')
        page.click('#switcher')
        page.fill('#paste',sample.replace('10.77.0.2','192.0.2.8'))
        assert 'W101' in page.inner_text('#status')
        page.fill('#paste','[Peer]\nEndpoint = bad')
        assert page.is_disabled('#save')
        page.click('#clear')
        assert page.locator('#drop .idle').is_visible()
        def drop(*texts):
            page.evaluate('''texts=>{
              const dt=new DataTransfer()
              for(const s of texts)dt.items.add(new File([s],'private-name.conf'))
              document.querySelector('#drop').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true}))
            }''',list(texts))
        drop(sample)
        page.wait_for_selector('#drop .ready')
        assert 'private-name' not in page.inner_text('#drop')
        page.click('[data-mode=split]')
        assert page.locator('#drop .pending').is_visible()
        drop(sample.replace('0.0.0.0/0','0.0.0.0/0, ::/0'))
        page.wait_for_selector('#drop .review')
        for language, prompt in [('en','Choose a direct region'),('zh','请选择直连地区')]:
            if language=='zh': page.click('#lang')
            assert prompt in page.inner_text('#status') and 'W104' in page.inner_text('#status')
            assert all(page.is_disabled('#'+k) for k in ['save','copy','reveal'])
            report=yaml.safe_load(page.text_content('#report'))
            assert report['pending']=='region' and not report['success'] and 'region' not in report
        page.click('#lang')
        page.select_option('#region','FR')
        assert page.is_enabled('#save') and 'W104' in page.inner_text('#status')
        assert 'Choose a direct region' not in page.inner_text('#status')
        page.select_option('#region','')
        assert page.is_disabled('#save') and 'W104' in page.inner_text('#status')
        drop(sample.replace('0.0.0.0/0','10.0.0.0/8'))
        page.wait_for_selector('#drop .bad')
        assert 'E107' in page.inner_text('#status') and page.is_disabled('#save')
        page.click('[data-mode=test]')
        drop(sample.replace('10.77.0.2','192.0.2.8'))
        page.wait_for_selector('#drop .review')
        drop('invalid')
        page.wait_for_selector('#drop .bad')
        drop(sample,sample)
        assert 'one profile' in page.inner_text('#status') and page.is_disabled('#save')
        # Replacing input must invalidate routing choices and old edit history.
        page.click('#clear')
        page.click('#switcher')
        page.keyboard.insert_text(sample)
        page.click('[data-mode=split]')
        page.select_option('#region','FR')
        page.locator('#paste').focus()
        page.keyboard.press('Control+a')
        page.keyboard.insert_text(sample.replace('10.77.0.2','10.77.0.99'))
        assert page.input_value('#region')=='' and page.is_disabled('#save')
        page.click('#clear')
        page.click('#switcher')
        page.keyboard.press('Control+z')
        assert page.input_value('#paste')=='' and page.is_disabled('#save')
        page.fill('#paste',sample.replace('192.0.2.8','wg.example.org'))
        assert 'W106' in page.inner_text('#status')
        page.click('#reveal')
        page.click('#confirmReveal')
        page.click('#reveal')
        assert page.is_hidden('#paste') and page.input_value('#paste')==''
        assert page.is_enabled('#save') and 'RERERERE' not in page.inner_text('#preview')
        # Mock clipboard writes only. No profile goes to the system clipboard.
        page.evaluate("""Object.defineProperty(navigator,'clipboard',{value:{
          writeText:()=>new Promise(r=>window.completeWrite=r)
        }})""")
        page.once('dialog',lambda d:d.dismiss())
        page.click('#save')
        assert 'Download requested' not in page.inner_text('#note')
        page.once('dialog',lambda d:d.accept())
        with page.expect_download() as approved:
            page.click('#save')
        assert approved.value.suggested_filename=='wire-test.yaml'
        page.once('dialog',lambda d:d.dismiss())
        page.click('#copy')
        assert not page.evaluate("!!window.completeWrite")
        page.once('dialog',lambda d:d.accept())
        page.click('#copy')
        page.click('#clear')
        page.evaluate('completeWrite()')
        expect(page.locator('#clipNotice')).to_contain_text('clipboard')
        page.click('#example')
        page.click('[data-mode=split]')
        for slow in (False,True):
            page.select_option('#region','FR')
            if slow:
                page.evaluate("""()=>{const orig=File.prototype.arrayBuffer
                  File.prototype.arrayBuffer=function(){File.prototype.arrayBuffer=orig
                  return new Promise(r=>window.finishOld=()=>r(new Uint8Array([255]).buffer))}}""")
            page.set_input_files('#file',dict(name='invalid.conf',mimeType='text/plain',buffer=bytes([255])))
            if slow: page.wait_for_function('!!window.finishOld')
            else: page.wait_for_selector('#drop .bad')
            page.select_option('#region','DE')
            drop(sample)
            page.wait_for_selector('#drop .pending')
            if slow: page.evaluate('finishOld()')
            assert page.input_value('#region')==''
            assert page.is_disabled('#save') and page.is_disabled('#copy')
            assert yaml.safe_load(page.text_content('#report'))['pending']=='region'
        page.click('#clear')
        page.click('#switcher')
        page.fill('#paste',sample+'\nUnknownRouting = sentinel')
        assert 'Do not remove unknown routing restrictions' in page.inner_text('#status')
        assert 'sentinel' not in page.text_content('#report') and page.is_disabled('#save')
        page.click('#lang')
        assert '勿删除未知的路由限制' in page.inner_text('#status')
        assert not errors,errors
        print(w,'ok')
        ctx.close()
    browser.close()
