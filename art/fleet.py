"""Original small Indian road vehicles. Units are metres. Front is -Y."""
from math import pi, sin, cos
import bpy
import bmesh

def fleet(root, piece, material):
    steel=material('Polished trim',(.56,.62,.68),.21,.66)
    black=material('Graphite',(.016,.020,.025),.49)
    rubber=material('Saddle',(.035,.031,.029),.83)
    glass=material('Blue smoked glass',(.041,.09,.128),.17,.39)
    ivory=material('Daylight',(.99,.94,.78),.23)
    red=material('Ruby lens',(.76,.012,.018),.24)
    amber=material('Amber lens',(1,.275,.018),.25)
    blue=material('Coastal enamel',(.026,.217,.356),.23,.34)
    paint=material('Touring enamel',(.61,.094,.031),.23,.32)
    for m in [blue,paint]:
        m.node_tree.nodes.get("Principled BSDF").inputs['Coat Weight'].default_value=.68

    def rail(name,points,radius,mat):
        from mathutils import Vector
        for a,b in zip(points,points[1:]):
            a,b=Vector(a),Vector(b)
            piece(body,name,(a+b)/2,(radius,radius,(a-b).length/2),mat,'tube',(b-a).to_track_quat('Z','Y').to_euler())
    def shell(name,rings,mat,edge=.014):
        verts=[]; faces=[]
        shape=[(-.82,0),(-.97,.08),(-1,.29),(-1,.69),(-.97,.88),(-.81,.985),(0,1),(.81,.985),(.97,.88),(1,.69),(1,.29),(.97,.08),(.82,0)]
        k=len(shape)
        for y,z,top,w in rings:
            verts.extend((u*w,y,z+v*(top-z)) for u,v in shape)
        faces.append(tuple(range(k)))
        for i in range(len(rings)-1):
            for j in range(k):
                a=i*k+j;b=i*k+(j+1)%k
                faces.append((a,b,b+k,a+k))
        faces.append(tuple(range(len(verts)-k,len(verts))))
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.materials.append(mat)
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
        obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);obj.parent=body
        mod=obj.modifiers.new('Pressed edges','BEVEL');mod.width=edge;mod.segments=3
        for p in mesh.polygons:p.use_smooth=True
    def part(name,xyz,scale,mat,rotation=(0,0,0),shape='cube'):
        obj=piece(body,name,xyz,scale,mat,shape,rotation)
        if shape=='cube':
            mod=obj.modifiers.new('Edge fillet','BEVEL');mod.width=.16;mod.segments=2
    def finish():
        # Bake and join static trim. Keep material slots shared for mobile draws.
        bpy.ops.object.select_all(action='DESELECT')
        items=list(body.children)
        for item in items:item.select_set(True)
        bpy.context.view_layer.objects.active=items[0]
        bpy.ops.object.convert(target='MESH')
        bpy.ops.object.join()
        bpy.context.object.name=body.name+' coachwork'
        return body

    out={}
    for suv in (False,True):
        body=root('Eastern Ghats SUV' if suv else 'City hatch')
        roof=1.76 if suv else 1.51
        belt=1.06 if suv else .95
        w=.936 if suv else .885
        shell('Pressings',[(-2.16,.36,belt-.2,w-.12),(-2.03,.295,belt-.13,w-.018),
          (-1.6,.28,belt-.08,w),(-.94,.265,belt,w),(.84,.26,belt,w),(1.75,.31,belt+.018,w),(2.075,.34,belt-.015,w-.06),(2.20,.4,belt-.12,w-.16)],paint)
        shell('Cabin',[(-1.16,belt-.05,belt+.017,w-.065),(-.49,belt-.026,roof-.08,w-.097),(-.19,belt-.019,roof-.035,w-.105),(1.19,belt-.015,roof-.044,w-.11),(1.59,belt-.015,roof-.11,w-.13),(2.006,belt-.025,belt+.01,w-.11)],glass)
        shell('Roof',[(-.55,roof-.1,roof-.071,w-.21),(-.26,roof-.075,roof,w-.139),(1.21,roof-.08,roof-.009,w-.14),(1.63,roof-.138,roof-.082,w-.15)],black if suv else paint)
        part('Grille',(0,-2.166,.57),(.49,.032,.156),black)
        for j in range(4):part('Slat',(0,-2.203,.477+.062*j),(.468,.01,.008),steel)
        part('Tailgate garnish',(0,2.194,belt-.211),(.723,.026,.025),red if suv else steel)
        part('Spoiler',(0,1.66,roof-.096),(.742,.17,.03),black)
        part('High stop lamp',(0,1.836,roof-.112),(.25,.012,.014),red)
        part('Bumper',(0,2.169,.425),(.746,.046,.065),black)
        for d in (-1,1):
            part('Headlight',(d*.642,-2.133,.697),(.198,.047,.069),ivory,(0,0,-d*.20))
            part('Fog lamp',(d*.656,-2.143,.46),(.088,.027,.033),ivory)
            part('Rear light',(d*.67,2.147,belt-.205),(.162,.061,.075),red)
            part('Reverse lamp',(d*.655,2.202,belt-.228),(.108,.011,.012),ivory)
            part('Turn repeater',(d*.748,-2.167,.644),(.053,.021,.025),amber)
            part('Mirror cap',(d*(w+.073),-.73,belt+.099),(.132,.083,.062),paint,shape='round')
            part('Mirror',(d*(w+.073),-.666,belt+.099),(.104,.028,.043),steel,shape='round')
            part('Side skirt',(d*w,0,.34),(.034,.82,.069),black)
            part('Belt strip',(d*(w-.027),.356,belt-.072),(.029,1.50,.012),steel)
            for y in [.2,1.27]:
                part('Pillar',(d*(w-.093),y,(belt+roof)/2),(.022,.055,(roof-belt)/2),black)
                part('Handle',(d*(w-.008),y-.13,belt-.148),(.021,.09,.017),steel)
            for y in [-1.31,1.31]:
                arch=[(d*(w+.013),y+.421*cos(j*pi/14),.371+.421*sin(j*pi/14)) for j in range(15)]
                rail('Wheel arch',arch,.039 if suv else .025,black)
            if suv:rail('Roof rail',[(d*.612,y,roof+h) for y,h in [(-.28,-.03),(-.11,.07),(1.21,.07),(1.48,-.065)]],.031,steel)
        out['ghats-suv' if suv else 'touring-car']=finish()

    # Step-through scooter with 1.26 m axle spacing and a one-piece apron.
    body=root('City 110')
    shell('Side cowls',[(.002,.35,.61,.174),(.11,.29,.702,.235),(.42,.275,.742,.263),(.68,.42,.74,.22),(.855,.56,.708,.17)],blue)
    shell('Saddle',[(-.021,.643,.707,.111),(.055,.645,.765,.186),(.42,.708,.811,.206),(.69,.715,.807,.18),(.761,.71,.775,.135)],rubber)
    shell('Apron',[(-.657,.5,.69,.175),(-.584,.32,.91,.226),(-.448,.24,.96,.243),(-.369,.27,.846,.206),(-.288,.28,.35,.203)],blue)
    shell('Beak',[(-.866,.41,.485,.077),(-.64,.473,.572,.113),(-.46,.413,.502,.108)],blue)
    shell('Handlebar cover',[(-.637,.981,1.096,.157),(-.545,.947,1.145,.22),(-.411,.979,1.114,.171)],blue)
    part('Floor',(0,-.148,.297),(.209,.232,.032),rubber)
    part('Headlight',(0,-.64,1.042),(.139,.022,.046),ivory)
    part('Rear light',(0,.85,.641),(.141,.022,.042),red)
    part('Mud flap',(0,.804,.395),(.084,.018,.152),black,(-.34,0,0))
    for d in [-1,1]:
        rail('Stalk',[(.17*d,-.51,1.08),(.284*d,-.487,1.277)],.009,steel)
        part('Mirror',(.302*d,-.482,1.289),(.065,.021,.042),steel,shape='round')
        part('Grip',(.27*d,-.492,1.026),(.088,.022,.022),black)
        part('Indicator',(.172*d,-.604,.794),(.031,.032,.082),amber,(.32,d*.29,0))
        rail('Fork',[(d*.076,-.63,.265),(d*.076,-.491,.708)],.026,steel)
        rail('Silver trim',[(d*.227,.118,.537),(d*.262,.391,.59),(d*.214,.678,.657)],.012,steel)
        rail('Grab rail',[(d*.169,.533,.766),(d*.187,.778,.831),(0,.841,.834)],.016,steel)
        part('Running strip',(d*.208,-.139,.288),(.012,.227,.014),steel)
    part('Silencer',(.162,.502,.27),(.071,.298,.081),black,shape='round')
    part('Heat shield',(.215,.502,.27),(.025,.235,.049),steel,shape='round')
    out['scooty']=finish()
    return out
