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
    paint=material('Touring enamel',(.61,.094,.031),.23,.32)
    paint.node_tree.nodes.get("Principled BSDF").inputs['Coat Weight'].default_value=.68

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

    jade=material('Kalinga teal',(.018,.32,.28),.29,.23)
    mustard=material('Taxi yellow',(.95,.48,.021),.32,.12)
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
