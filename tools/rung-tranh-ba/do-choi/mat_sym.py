# chân dung con chuột Cảm tình từ mô hình gốc của Phi (glb/tok.txt), nền trong suốt
import bpy,base64,sys,math
from mathutils import Vector
s=open(sys.argv[1]).read().strip(); s=s.split(',',1)[1] if s.startswith('data:') else s; open('/tmp/tok.glb','wb').write(base64.b64decode(s))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='/tmp/tok.glb'); sc=bpy.context.scene
P=[o.matrix_world@Vector(c) for o in sc.objects if o.type=='MESH' for c in o.bound_box]; lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]; print('KHUNG',lo,hi); H=hi[2]-lo[2]
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=H*float(sys.argv[3]); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); zc=lo[2]+H*float(sys.argv[4]); o.location=((lo[0]+hi[0])/2,-H*4,zc+H*.5); o.rotation_euler=(math.pi/2-math.atan(.5/4),0,0); sc.camera=o
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=1.1; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
l=bpy.data.lights.new('s','SUN'); l.energy=2.6; q=bpy.data.objects.new('s',l); q.rotation_euler=(.8,0,-.5); sc.collection.objects.link(q)
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=360; sc.view_settings.view_transform='Standard'; sc.render.filepath=sys.argv[2]; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
