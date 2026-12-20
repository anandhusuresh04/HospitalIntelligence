export default {
 publicDir:false,
 build:{
  assetsInlineLimit:0, emptyOutDir:false, sourcemap:false,
  commonjsOptions:{include:[/node_modules/,/verified\.cjs$/]},
  // Keep the approved font bytes and emit a single-extension allowlist name.
  rollupOptions:{output:{assetFileNames:(asset:{names:string[]})=>
    asset.names[0]?.endsWith('.woff2')?'assets/type-[hash][extname]':'assets/[name]-[hash][extname]'
  }}
 }
}
