function translate(issue,area){
  const {field,code}=issue
  const dict={
    E100:'Unsupported mode or input over 64 KiB.',
    E101:'Check section names, field placement, syntax and duplicates. Use one peer.',
    E102:'Missing '+field+'. Check the client profile.',
    E103:field==='MTU'?'Use an MTU from 1280 to 65495.':'Check the integer range for '+field+'.',
    E104:field+' must be a nonzero 32-byte Base64 key.',
    E105:'Use one IPv4 and at most one IPv6 tunnel address.',
    E106:'Check the host and port. Bracket IPv6 endpoints.',
    E107:'Use aligned CIDRs covering each required family in full.',
    E108:'Use DNS IPs from supported address families.',
    E109:'Scripts cannot be imported or run.',
    E110:'Unknown directive. Check the indicated line and export format. Do not remove unknown routing restrictions.',
    E111:'SaveConfig must be true or false.',
    E112:'Only automatic routing tables are supported.',
    E113:'Custom firewall marks cannot be preserved.',
    W101:'Tunnel and endpoint addresses match. Check Address.',
    W102:'Unusual IPv4 tunnel address. Verify Address.',
    W103:field+' duplicates another key. Check each key.',
    W104:'No IPv6 tunnel address. Exporting IPv4 only.',
    W106:field+' uses a published sample value. Do not use it for real connections. Check your profile.',
    W105:'Fixed local port omitted. Stop if you depend on it.',
    I101:'DNS applies to the node only.',
    E114:'Choose a direct region.',
    I102:area+' IPs go direct. GeoIP data required.',
    I103:'Node only. Preserve routing when merging.',
    I104:'Local port selected by the core.',
    I105:'No config file writeback.',
    I106:'Client rules handle routing.',
    I108:'Bundled demo credentials. For import tests only. Cannot connect.',
    I107:'Firewall mark disabled.'
  }
  return {...issue,message:dict[code]||'Check the source profile.'}
}
if(typeof module!=='undefined')module.exports=translate
