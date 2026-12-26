import {defineConfig} from 'vite'
import {ownProcess} from '../series/own-process.mjs'
import {start} from './relay.mjs'
import {phones} from './phone-relay.mjs'
const host='127.0.0.1',port=5271
// Room codes without NET- meet on this computer. Without the relay every such
// room reads OFFLINE, so it runs with the garage unless one is already open.
function relay(){
  return {name:'local-relay',apply:'serve',configureServer(server){
    let wss,timer,closed=false
    const open=()=>{
      wss=start()
      wss.on('error',e=>{if(e.code!=='EADDRINUSE')server.config.logger.warn('Local relay: '+e.message);if(!closed)timer=setTimeout(open,3000)})
    }
    open()
    const close=server.close.bind(server)
    server.close=async()=>{
      closed=true
      clearTimeout(timer)
      for(const socket of wss.clients)socket.close(1001,'Stopping')
      wss.close()
      await close()
    }
  }}
}
// Lets a phone on the same Wi-Fi drive. See phone-relay.mjs.
function phone(){
  return {name:'phone-relay',apply:'serve',configureServer(server){
    let link,timer,closed=false
    const open=()=>{
      link=phones({log:text=>server.config.logger.info(text)})
      link.ready.then(r=>r.page&&server.config.logger.info('  Phone controller: '+r.page),e=>{link.close();if(e.code!=='EADDRINUSE')server.config.logger.warn('Phone controller: '+e.message);if(!closed)timer=setTimeout(open,3000)})
    }
    open()
    const close=server.close.bind(server)
    server.close=async()=>{closed=true;clearTimeout(timer);link.close();await close()}
  }}
}
export default defineConfig({plugins:[ownProcess(),relay(),phone()],publicDir:'../public',server:{host,port,strictPort:true,fs:{allow:['..']}},preview:{host,port,strictPort:true}})
