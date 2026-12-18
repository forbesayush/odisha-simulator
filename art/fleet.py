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
    # Low-floor city bus. The sliding door, display and rotating wheels are animated in Three.
    jade=material('Kalinga teal',(.018,.32,.28),.29,.23)
    lime=material('Leaf stripe',(.39,.72,.10),.33)
    cream=material('Porcelain',(.91,.86,.7),.32)
    mustard=material('Taxi yellow',(.95,.48,.021),.32,.12)
    body=root('Ama city low floor')
    shell('Bus skirt',[(y,.40,1.84,w) for y,w in [(-4.78,1.25),(-4.59,1.46),(4.59,1.46),(4.78,1.28)]],jade)
    shell('Window surround',[(y,1.71,3.14,w) for y,w in [(-4.74,1.24),(-4.57,1.44),(4.57,1.44),(4.76,1.22)]],black)
    shell('Roof',[(y,3.12,3.29,w) for y,w in [(-4.68,1.30),(-4.46,1.47),(4.46,1.47),(4.68,1.30)]],cream)
    part('Climate unit',(0,.56,3.37),(1.08,1.64,.11),cream)
    for k in [-.24,1.24]:
        part('Fan',(0,k,3.47),(.54,.54,.029),black,shape='round')
    part('Windscreen',(0,-4.754,1.98),(1.275,.04,.716),glass)
    part('Rear glass',(0,4.76,2.31),(1.225,.035,.477),glass)
    part('Front bumper',(0,-4.76,.562),(1.29,.042,.109),black)
    part('Front badge',(0,-4.781,.925),(.55,.033,.047),steel)
    for j in range(6):
        part('Vent',(0,4.78,.649+j*.072),(.86,.028,.019),black)
    for d in [-1,1]:
        part('Lamp pod',(1.03*d,-4.786,.862),(.221,.041,.129),ivory)
        part('Tail cluster',(1.132*d,4.777,1.156),(.106,.04,.47),red)
        part('Indicator',(1.132*d,4.79,1.27),(.106,.046,.075),amber)
        part('Wiper',(.55*d,-4.807,1.621),(.484,.024,.021),black,(0,-.16,0))
        rail('Mirror stay',[(1.271*d,-4.48,2.92),(1.695*d,-4.53,2.92),(1.695*d,-4.53,2.47)],.029,black)
        part('Mirror housing',(1.69*d,-4.53,2.417),(.099,.073,.224),black)
        part('Mirror lens',(1.69*d,-4.45,2.417),(.08,.017,.184),steel)
        for j in range(7):
            y=-3.78+j*1.265
            part('Passenger window',(1.447*d,y,2.407),(.024,.575,.484),glass)
            part('Slider',(1.473*d,y,2.606),(.011,.582,.014),steel)
        part('Waist stripe',(1.467*d,0,1.59),(.025,4.48,.091),lime)
        part('Pinstripe',(1.47*d,0,1.413),(.029,4.46,.031),cream)
        for y in [-2.94,2.96]:
            rail('Wheel arch',[(1.477*d,y+.63*cos(j*pi/16),.57+.63*sin(j*pi/16)) for j in range(17)],.041,black)
    out['ama-city-bus']=finish()

    body=root('Bhubaneswar auto')
    shell('Passenger tub',[(-.86,.236,.642,.30),(-.57,.211,.864,.55),(.78,.217,.854,.673),(1.23,.27,.927,.605)],jade)
    shell('Cowl',[(-1.14,.52,.96,.287),(-.98,.392,1.048,.539),(-.77,.325,1.042,.574)],mustard)
    part('Windshield',(0,-.892,1.354),(.53,.04,.337),glass,(-.242,0,0))
    shell('Canopy',[(-.841,1.61,1.69,.522),(-.68,1.61,1.784,.651),(.92,1.601,1.794,.688),(1.267,1.47,1.635,.585)],black)
    part('Hood back',(0,1.20,1.18),(.604,.053,.354),black)
    part('Back window',(0,1.257,1.309),(.41,.013,.147),glass)
    part('Passenger bench',(0,.769,.939),(.593,.136,.278),rubber)
    part('Driver backrest',(0,-.009,.934),(.334,.101,.24),black)
    part('Handlebar',(0,-.551,.96),(.328,.035,.034),steel)
    part('Mudguard',(0,-1.11,.588),(.13,.32,.064),jade,shape='round')
    for d in [-1,1]:
        rail('Pillar',[(.577*d,-.904,.926),(.563*d,-.785,1.65),(.653*d,.867,1.653),(.628*d,.88,.776)],.032,mustard)
        rail('Handrail',[(.622*d,.083,.721),(.622*d,.083,1.635)],.021,steel)
        part('Running board',(.64*d,.12,.26),(.091,.42,.04),black)
        part('Lens',(.277*d,-1.148,.764),(.096,.053,.091),ivory,shape='round')
        part('Back lens',(.48*d,1.235,.586),(.083,.031,.113),red)
        part('Mirror',(.696*d,-.86,1.298),(.082,.044,.124),steel,shape='round')
    out['auto-rickshaw']=finish()
    return out
