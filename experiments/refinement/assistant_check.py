import bpy,time,json
from bl_ext.user_default.open_painter.ai import session as s
def connect():
    print('Online',bpy.app.online_access,'Sharing',s.preferences().director_share_context,flush=True)
    s.connect(bpy.context)
    s.state['auto_login']=False
    for _ in range(300):
        s.tick()
        if s.state["models"] or not s.connection:break
        time.sleep(.1)
    print({k:s.state[k] for k in ['signed_in','status','models','plan','runtime']},flush=True)
if __name__=='__main__':
    try:connect()
    finally:s.disconnect()
