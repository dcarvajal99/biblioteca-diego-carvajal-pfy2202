import{$ as e,B as t,F as n,H as r,I as i,J as a,L as o,O as s,Q as c,R as l,U as u,V as d,W as f,X as p,Z as m,at as ee,j as h,ot as g,x as _,z as v}from"./index-D8nVxQt6.js";import{t as y}from"./errores-DsiQsQ6T.js";var b=g(ee(),1);function x(e){let t=b.useContext(m()),n=e||t.client;return c(!!n,30),n}var te=1,S,C={};function w(e){return e in C&&(delete C[e],!0)}var T={setImmediate:function(e){var t=te++;return C[t]=!0,S||=Promise.resolve(),S.then(function(){return w(t)&&e()}),t},clearImmediate:function(e){w(e)}},E=T.setImmediate,D=T.clearImmediate,O={setImmediate:function(){var e=[...arguments];return(O.delegate?.setImmediate||E).apply(void 0,f([],u(e)))},clearImmediate:function(e){return(O.delegate?.clearImmediate||D)(e)},delegate:void 0},ne=function(e){r(t,e);function t(t,n){var r=e.call(this,t,n)||this;return r.scheduler=t,r.work=n,r}return t.prototype.requestAsyncId=function(t,n,r){return r===void 0&&(r=0),r!==null&&r>0?e.prototype.requestAsyncId.call(this,t,n,r):(t.actions.push(this),t._scheduled||=O.setImmediate(t.flush.bind(t,void 0)))},t.prototype.recycleAsyncId=function(t,n,r){if(r===void 0&&(r=0),r==null?this.delay>0:r>0)return e.prototype.recycleAsyncId.call(this,t,n,r);var i=t.actions;n!=null&&i[i.length-1]?.id!==n&&(O.clearImmediate(n),t._scheduled===n&&(t._scheduled=void 0))},t}(t),re=new(function(e){r(t,e);function t(){return e!==null&&e.apply(this,arguments)||this}return t.prototype.flush=function(e){this._active=!0;var t=this._scheduled;this._scheduled=void 0;var n=this.actions,r;e||=n.shift();do if(r=e.execute(e.state,e.delay))break;while((e=n[0])&&e.id===t&&n.shift());if(this._active=!1,r){for(;(e=n[0])&&e.id===t&&n.shift();)e.unsubscribe();throw r}},t}(v))(ne),ie=typeof e(()=>window.document.createElement)==`function`,k=new Map,A=new Map,j=!0,M=!1;function N(e){return e.replace(/[\s,]+/g,` `).trim()}function P(e){return N(e.source.body.substring(e.start,e.end))}function F(e){var t=new Set,n=[];return e.definitions.forEach(function(e){if(e.kind===`FragmentDefinition`){var r=e.name.value,i=P(e.loc),a=A.get(r);a&&!a.has(i)?j&&console.warn(`Warning: fragment with name `+r+` already exists.
graphql-tag enforces all fragment names across your application to be unique; read more about
this in the docs: http://dev.apollodata.com/core/fragments.html#unique-names`):a||A.set(r,a=new Set),a.add(i),t.has(i)||(t.add(i),n.push(e))}else n.push(e)}),d(d({},e),{definitions:n})}function I(e){var t=new Set(e.definitions);t.forEach(function(e){e.loc&&delete e.loc,Object.keys(e).forEach(function(n){var r=e[n];r&&typeof r==`object`&&t.add(r)})});var n=e.loc;return n&&(delete n.startToken,delete n.endToken),e}function L(e){var t=N(e);if(!k.has(t)){var n=a(e,{experimentalFragmentVariables:M,allowLegacyFragmentVariables:M,experimentalFragmentArguments:M});if(!n||n.kind!==`Document`)throw Error(`Not a valid GraphQL document.`);k.set(t,I(F(n)))}return k.get(t)}function R(e){var t=[...arguments].slice(1);typeof e==`string`&&(e=[e]);var n=e[0];return t.forEach(function(t,r){t&&t.kind===`Document`?n+=t.loc.source.body:n+=t,n+=e[r+1]}),L(n)}function z(){k.clear(),A.clear()}function B(){j=!1}function V(){M=!0}function H(){M=!1}var U={gql:R,resetCaches:z,disableFragmentWarnings:B,enableExperimentalFragmentVariables:V,disableExperimentalFragmentVariables:H};(function(e){e.gql=U.gql,e.resetCaches=U.resetCaches,e.disableFragmentWarnings=U.disableFragmentWarnings,e.enableExperimentalFragmentVariables=U.enableExperimentalFragmentVariables,e.disableExperimentalFragmentVariables=U.disableExperimentalFragmentVariables})(R||={}),R.default=R;function W(e,t){let n=b.useRef(void 0);return n.current&&p(n.current.deps,t)||(n.current={value:e(),deps:t}),n.current.value}var G=Symbol.for(`apollo.skipToken`),ae=Symbol.for(`apollo.hook.wrappers`);function K(e,t,n){let r=[n.queryManager,e.startsWith(`use`)?b.useContext(m()):void 0],i=t;for(let t of r){let n=t?.[ae]?.[e];n&&(i=n(i))}return i}var q=b.useSyncExternalStore,J=e(()=>navigator.product)==`ReactNative`,oe=e(()=>navigator.userAgent.indexOf(`jsdom`)>=0)||!1,se=(ie||J)&&!oe,ce=q||((e,t,n)=>{let r=t(),[{inst:i},a]=b.useState({inst:{value:r,getSnapshot:t}});return se?b.useLayoutEffect(()=>{Object.assign(i,{value:r,getSnapshot:t}),Y(i)&&a({inst:i})},[e,r,t]):Object.assign(i,{value:r,getSnapshot:t}),b.useEffect(()=>(Y(i)&&a({inst:i}),e(function(){Y(i)&&a({inst:i})})),[e]),r});function Y({value:e,getSnapshot:t}){try{return e!==t()}catch{return!0}}var X=Symbol(),Z=function(e,...[t]){"use no memo";return K(`useQuery`,le,x(typeof t==`object`?t.client:void 0))(e,t)};function le(e,t={}){let n=x(typeof t==`object`?t.client:void 0),{ssr:r}=typeof t==`object`?t:{},i=ue(e,t,n.defaultOptions.watchQuery);function a(t){let r=n.watchQuery(i);return{client:n,query:e,observable:r,resultData:{current:r.getCurrentResult(),previousData:t?.resultData.current.data,variables:r.variables}}}let[o,s]=b.useState(a);(n!==o.client||e!==o.query)&&s(o=a(o));let{observable:c,resultData:l}=o;de(i,c),pe(l,c,i);let u=fe(c,l,r),d=b.useMemo(()=>({refetch:c.refetch.bind(c),fetchMore:c.fetchMore.bind(c),updateQuery:c.updateQuery.bind(c),startPolling:c.startPolling.bind(c),stopPolling:c.stopPolling.bind(c),subscribeToMore:c.subscribeToMore.bind(c)}),[c]),f=l.previousData;return b.useMemo(()=>{let{partial:e,...t}=u;return{...t,client:n,observable:c,variables:c.variables,previousData:f,...d}},[u,n,c,f,d])}var Q=Symbol();function ue(e,t,r){return W(()=>{if(t===G){let t={...i(r,{query:e,fetchPolicy:`standby`}),[n]:!0};return t[Q]=!0,t}let a=i(r,{...t,query:e});return t.skip&&(a.initialFetchPolicy=t.initialFetchPolicy||t.fetchPolicy,a.fetchPolicy=`standby`),a},[e,t,r])}function de(e,t){"use no memo";e.fetchPolicy||=t.options.initialFetchPolicy}function fe(e,t,n){"use no memo";let r=e.options.fetchPolicy;return ce(b.useCallback(n=>{let r=e.pipe(l(re)).subscribe(r=>{let i=t.current;p(i,r)&&p(t.variables,e.variables)||(t.variables=e.variables,i.data&&!p(i.data,r.data)&&(t.previousData=i.data),t.current=r,n())});return()=>{setTimeout(()=>r.unsubscribe())}},[e,t]),()=>t.current,()=>r!==`standby`&&n===!1||r===`no-cache`?Z.ssrDisabledResult:t.current)}function pe(e,t,n){"use no memo";if(t[X]&&!p(t[X],n)){t[X][Q]&&!n.initialFetchPolicy&&(n.initialFetchPolicy=n.fetchPolicy),me(t[X],n)?t.reobserve(n):t.applyOptions(n);let r=t.getCurrentResult();p(r.data,e.current.data)||(e.previousData=e.current.data||e.previousData),e.current=r,e.variables=t.variables}t[X]=n}function me(e,t){return e.query!==t.query||!p(e.variables,t.variables)||e.fetchPolicy!==t.fetchPolicy&&(t.fetchPolicy===`standby`||e.fetchPolicy===`standby`)}Z.ssrDisabledResult=o({loading:!0,data:void 0,dataState:`empty`,error:void 0,networkStatus:h.loading,partial:!0});var $=s();function he({mensaje:e,ruta:t,textoRuta:n}){return(0,$.jsxs)(`div`,{className:`rounded-lg border border-borde bg-blanco p-5`,children:[(0,$.jsxs)(`p`,{children:[e,` Puede que el enlace esté mal escrito o que el registro ya no exista.`]}),(0,$.jsx)(`div`,{className:`mt-3`,children:(0,$.jsx)(_,{ruta:t,variante:`principal`,children:n})})]})}var ge=R`
  query PrestatariosDelGenero($genero: ID!) {
    librosDelGenero(genero: $genero, limite: 10) {
      id
      prestamosActivos {
        id
        fechaPrestamo
        fechaDevolucion
        estado
        usuario { id nombre }
      }
    }
  }
`,_e=R`
  query PrestamosDelLibro($id: ID!) {
    libro(id: $id) {
      id
      prestamos {
        id
        fechaPrestamo
        fechaDevolucion
        devueltoEl
        estado
        usuario { id nombre tipo }
      }
    }
  }
`,ve=R`
  query UsuarioConPrestamos($id: ID!) {
    usuario(id: $id) {
      id
      nombre
      correo
      tipo
      prestamos {
        id
        fechaPrestamo
        fechaDevolucion
        devueltoEl
        estado
        libro { id titulo autor isbn }
      }
    }
  }
`;function ye(e,t,{omitir:n=!1}={}){let{data:r,loading:i,error:a,refetch:o}=Z(e,{variables:t,skip:n});return{datos:r??null,cargando:i,error:y(a),recargar:()=>o().catch(()=>{})}}export{he as a,ve as i,_e as n,ge as r,ye as t};