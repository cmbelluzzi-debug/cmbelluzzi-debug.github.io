/* Angolon guest demo: isolates every browser store under a demo prefix, so nothing here can read or overwrite data that other Angolon pages on this host keep. */
(function(){
  var P='angolon-demo::';
  try{
    var real=window.localStorage, realS=window.sessionStorage;
    function wrap(st,pre){
      var api={
        getItem:function(k){return st.getItem(pre+k)},
        setItem:function(k,v){st.setItem(pre+k,String(v))},
        removeItem:function(k){st.removeItem(pre+k)},
        key:function(i){var ks=api._keys();return i<ks.length?ks[i]:null},
        clear:function(){api._keys().forEach(function(k){st.removeItem(pre+k)})},
        _keys:function(){var o=[];for(var i=0;i<st.length;i++){var k=st.key(i);if(k&&k.indexOf(pre)===0)o.push(k.slice(pre.length))}return o}
      };
      return new Proxy(api,{get:function(t,p){if(p==='length')return t._keys().length;if(p in t)return t[p];return t.getItem(String(p))},
        set:function(t,p,v){t.setItem(String(p),v);return true},deleteProperty:function(t,p){t.removeItem(String(p));return true},
        ownKeys:function(t){return t._keys()},getOwnPropertyDescriptor:function(t,p){var v=t.getItem(String(p));return v===null?undefined:{value:v,enumerable:true,configurable:true,writable:true}},
        has:function(t,p){return p in t||t.getItem(String(p))!==null}});
    }
    var L=wrap(real,P),Sx=wrap(realS,P);
    Object.defineProperty(window,'localStorage',{get:function(){return L},configurable:true});
    Object.defineProperty(window,'sessionStorage',{get:function(){return Sx},configurable:true});
  }catch(e){}
  try{
    var idb=window.indexedDB;
    if(idb&&idb.open){var o=idb.open.bind(idb),d=idb.deleteDatabase.bind(idb);
      idb.open=function(n,v){return v===undefined?o(P+n):o(P+n,v)};idb.deleteDatabase=function(n){return d(P+n)};}
  }catch(e){}
  window.__ANGOLON_DEMO=true;
})();
