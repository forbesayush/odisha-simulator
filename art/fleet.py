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
    pearl=material('Pearl grey',(.66,.685,.66),.21,.28)
    copper=material('Copper satin',(.63,.27,.082),.32,.46)
    ocean=material('Marine lacquer',(.012,.084,.183),.2,.32)
    for m in [blue,paint,pearl,ocean]:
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
    for variant in ('touring-car','ghats-suv','metro-taxi','coast-mpv'):
        suv=variant in ('ghats-suv','coast-mpv')
        cab=variant=='metro-taxi'
        maxi=variant=='coast-mpv'
        body=root('Eastern Ghats SUV' if suv else 'City hatch')
        roof=1.904 if maxi else 1.806 if suv else 1.485
        belt=1.06 if suv else .95
        w=.936 if suv else .885
        shell('Pressings',[(-2.16,.36,belt-.2,w-.12),(-2.03,.295,belt-.13,w-.018),
          (-1.6,.28,belt-.08,w),(-.94,.265,belt,w),(.84,.26,belt,w),(1.75,.31,belt+.018,w),(2.075,.34,belt-.015,w-.06),(2.20,.4,belt-.12,w-.16)],paint)
        # Taller five-door utility body and sloping city fastback use different glass houses.
        a=-.86 if maxi else -.63 if suv else -.45
        rear=1.74 if suv else 1.32
        shell('Panoramic cabin',[(-1.31,belt-.05,belt+.017,w-.081),
          (a,belt-.032,roof-.096,w-.112),(a+.24,belt-.014,roof-.025,w-.122),
          (rear-.24,belt-.03,roof-.028,w-.109),(rear,belt-.024,roof-.074,w-.135),
          (1.989,belt-.03,belt+.021,w-.116)],glass)
        shell('Floating cap',[(a-.06,roof-.13,roof-.089,w-.194),(a+.18,roof-.063,roof,w-.134),
          (rear-.25,roof-.066,roof-.005,w-.125),(rear+.054,roof-.117,roof-.055,w-.136)],black if suv else paint)
        if suv:
            shell('Clamshell',[(-2.163,.705,.886,.73),(-1.98,.728,1.00,.862),(-1.33,.847,1.081,.904),(-1.22,.907,1.052,.827)],paint)
        part('Split grille',(0,-2.179,.592),(.612,.035,.19 if suv else .128),black)
        for j in range(11 if suv else 4):
            if suv:part('Upright grille blade',((j-5)*.102,-2.221,.601),(.018,.014,.135),steel)
            else:part('Stainless blade',(0,-2.221,.511+j*.055),(.589,.012,.007),steel)
        part('Nose strip',(0,-2.193,.84 if suv else .736),(.728,.012,.013),ivory)
        part('Lower air dam',(0,-2.117,.352),(.711,.059,.048),black)
        part('Tail opening',(0,2.175,belt-.19),(.788,.038,.094),black)
        part('Rear blade',(0,2.22,belt-.161),(.78,.017,.015),red)
        part('Wiper',(.13,1.902,belt+.112),(.33,.013,.012),black,(0,-.041,0))
        part('Diffuser',(0,2.191,.328),(.54,.069,.052),steel)
        if cab:
            part('Cab light',(0,-.039,roof+.08),(.26,.081,.083),amber)
        if maxi:
            part('Roof box',(0,.658,roof+.17),(.519,.821,.136),black,shape='round')
        part('Tailgate garnish',(0,2.194,belt-.211),(.723,.026,.025),red if suv else steel)
        part('Spoiler',(0,rear+.05,roof-.096),(.742,.17,.03),black)
        part('High stop lamp',(0,rear+.228,roof-.112),(.25,.012,.014),red)
        part('Bumper',(0,2.169,.425),(.746,.046,.065),black)
        for d in (-1,1):
            rail('A pillar',[(d*(w-.082),-1.29,belt),(d*(w-.12),a,roof-.066)],.031,paint)
            rail('Rear pillar',[(d*(w-.12),rear,roof-.071),(d*(w-.108),1.979,belt)],.071,paint)
            for y in [.18,1.193]:
                rail('Door cut',[(d*(w+.005),y,.385),(d*(w+.005),y-.04,belt-.139)],.005,black)
            rail('Character line',[(d*(w+.014),-1.53,belt-.26),(d*(w+.016),.42,belt-.222),(d*(w+.015),1.54,belt-.195)],.012,steel)
            part('Lamp hook',(d*.804,2.139,belt-.245),(.029,.054,.134),red)
            part('Lower reflector',(d*.665,2.217,.454),(.094,.013,.018),red)
            part('Recess',(d*.716,-2.112,.471),(.126,.062,.095),black)
            if cab:part('Taxi stripe',(d*(w+.012),0,.722),(.012,1.45,.053),amber)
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
        out[variant]=finish()

    # Step-through scooter with 1.26 m axle spacing and a one-piece apron.
    body=root('Bhubaneswar pearl step-through')
    shell('Rear apron',[(.204,.38,.599,.215),(.49,.396,.743,.284),(.752,.471,.747,.218),(.884,.592,.704,.161)],pearl)
    shell('Front apron',[(-.704,.522,.63,.107),(-.653,.42,.856,.189),(-.517,.341,.99,.253),(-.438,.279,.991,.246),(-.369,.284,.857,.206)],pearl)
    shell('Brow',[(-.675,.994,1.09,.139),(-.566,.938,1.167,.245),(-.391,.972,1.12,.16)],pearl)
    part('Rear lens bar',(0,.885,.643),(.161,.013,.036),red)
    part('LED face',(0,-.679,1.048),(.136,.013,.041),ivory)
    part('Instrument hood',(0,-.408,1.093),(.102,.046,.047),glass,(-.43,0,0))
    part('Kick case',(-.117,.491,.295),(.085,.294,.111),black,shape='round')
    for d in (-1,1):
        rail('V lamp',[(d*.201,-.611,.846),(d*.132,-.671,.707),(d*.043,-.709,.641)],.013,ivory)
        rail('Cowl bead',[(d*.243,.168,.478),(d*.283,.464,.543),(d*.22,.738,.621)],.017,copper)
        for k in range(4):
            part('Side vent',(d*.273,.37+k*.049,.631),(.013,.011,.044),black,(-.31,0,0))
        part('Brake lever',(d*.282,-.566,1.025),(.09,.009,.008),steel,(0,0,.17*d))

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
    body=root('Sea glass electric low floor')
    shell('Raked nose',[(-4.791,.506,1.76,1.189),(-4.685,.414,2.987,1.319),(-4.471,.42,3.238,1.466),(-4.114,.41,3.206,1.45)],ocean)
    shell('Battery pack',[(-3.47,3.229,3.319,1.053),(-3.105,3.235,3.544,1.114),(-1.217,3.229,3.538,1.11),(-.983,3.229,3.32,1.049)],cream)
    part('Rear apron',(0,4.754,1.148),(1.218,.044,.728),ocean)
    part('Rear route light',(0,4.82,2.949),(.719,.02,.069),red)
    for d in (-1,1):
        part('Daylight',(d*1.071,-4.835,.875),(.168,.013,.041),ivory)
        part('Pillar lamp',(d*1.29,4.734,1.994),(.043,.066,.813),red)
        part('Rocker',(d*1.455,0,.589),(.036,4.449,.207),ocean)
        for k in range(8):
            part('Saloon divider',(d*1.466,-4.41+k*1.26,2.441),(.013,.021,.608),black)
        for k in range(5):
            part('Cooling vent',(d*1.479,4.04,.88+.087*k),(.019,.359,.018),black)
        for k in range(7):
            y=-3.55+k*1.08
            part('Wave',(d*1.485,y,1.242+.18*sin(y)),(.014,.542,.042),cream,(.15*cos(y),0,0))
        rail('Cheek',[(1.25*d,-4.783,1.208),(1.19*d,-4.842,.796),(.88*d,-4.844,.729)],.029,lime)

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

    body=root('Old Town auto')
    shell('Luggage valance',[(.891,.306,.546,.58),(1.26,.343,.876,.607),(1.313,.39,.851,.548)],mustard)
    part('Top light',(0,-.682,1.792),(.164,.067,.07),mustard)
    for d in (-1,1):
        rail('Awning hem',[(d*.522,-.819,1.644),(d*.673,-.533,1.677),(d*.691,.902,1.656),(d*.596,1.242,1.545)],.02,mustard)
        rail('Side guard',[(d*.568,-.319,.31),(d*.684,.167,.294),(d*.657,1.047,.358)],.023,steel)
        part('Rear cluster',(d*.445,1.313,.61),(.077,.02,.103),red)
    for k in range(5):
        part('Engine vent',(0,1.323,.409+.072*k),(.3,.012,.012),black)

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
