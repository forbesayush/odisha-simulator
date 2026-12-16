"""Roadside interiors, in local game coordinates. Front door points along +Z."""
from sun_hall import Relief

def architecture(material):
    palette=[material('Bazar '+name,color) for name,color in [
        ('lime',(.92,.73,.46)),('timber',(.17,.058,.025)),('grille',(.035,.07,.075)),
        ('marigold',(.95,.46,.035)),('lagoon',(.023,.32,.32)),('terracotta',(.59,.083,.035)),
        ('indigo',(.05,.115,.225)),('jade',(.13,.39,.12)),('tile',(.59,.46,.32))]]
    result={}
    def box(x,y,z,w,h,d,slot):
        r.block(x,-z,y,w,d,h,slot)
    for name,accent in [('provisions',4),('homestead',5),('workshop',6)]:
        r=Relief()
        # A clear 3.4 m doorway allows the player and the camera to pass through.
        box(0,-.041,0,9,.16,8,8)
        for i in range(-4,5):
            for j in range(-4,4):
                if (i+j)%2==0:
                    box(i,.044,j+.5,.98,.01,.98,0)
        box(0,1.94,-4,9,4,.24,0)
        for s in [-1,1]:
            box(s*4.5,1.94,0,.24,4,8,0)
            box(s*3.1,1.94,4,2.8,4,.24,accent)
            box(s*3.1,1.9,4.14,2,1.94,.1,1)
            box(s*3.1,1.9,4.21,1.81,1.7,.08,2)
            for i in range(-3,4):
                box(s*3.1+i*.25,1.9,4.26,.042,1.74,.052,8)
            box(s*3.1,.94,4.26,2.16,.14,.42,0)
            box(s*1.68,1.75,4.18,.24,3.5,.34,1)
            for y in [.28,.47,2.93,3.15]:
                box(s*1.68,y,4.17,.32,.09,.41,3)
            for j in range(-3,4):
                box(s*4.66,1.96,j,.1,3.92,.12,accent)
            for y in [.24,3.48]:
                box(s*4.48,y,0,.4,.22,8.5,accent)
        box(0,3.61,4,9.42,.77,.55,1)
        box(0,3.06,4.55,9.7,.14,1.1,accent)
        box(0,.012,4.69,3.4,.048,1.33,1)
        box(0,.044,4.69,2.54,.022,1.16,accent)
        for i in range(-4,5):
            box(i*.27,.058,4.69,.08,.012,1.14,3)
        if name=='homestead':
            box(-2.7,.36,.25,2.3,.53,3.3,1)
            box(-2.7,.67,.25,2.34,.18,3.35,0)
            box(-2.7,.79,.86,2.38,.09,2.06,accent)
            box(-2.7,.85,-.96,1.56,.18,.63,0)
            for i in range(8):
                box(-2.7,.85,.23+i*.2,2.32,.024,.055,3)
            box(2.94,1.28,-3.44,2.56,2.54,.69,1)
            for x in [2.33,3.55]:
                box(x,1.29,-3.07,1.13,2.3,.09,8)
                box(x,1.28,-3,.08,.33,.07,3)
            box(.1,.065,0,2.62,.022,3.2,6)
        else:
            box(0,.55,-1.44,6.46,1.04,.76,accent)
            box(0,1.11,-1.44,6.7,.14,.96,1)
            box(0,.72,-1.04,6.46,.09,.07,3)
            for j in range(3):
                box(0,1.15+j*.67,-3.59,8.2,.1,.68,1)
                for k in range(16):
                    box(-3.75+k*.5,1.37+j*.67,-3.56,.37,.34+.04*(k%3),.32,
                        3+(j*5+k)%5 if name=='provisions' else [2,6,8][k%3])
            if name=='workshop':
                for s in [-1,1]:
                    for j in range(6):
                        box(s*3.87,.16+j*.23,1.2,1,.21,.59,2 if j%2 else 6)
                        box(s*3.87,.16+j*.23,1.52,.27,.035,.08,8)
        result[name]=r.mesh(name,palette)
    r=Relief()
    for s in [-1,1]:
        for row in range(12):
            z=(.19+row*.38)*s
            y=5.07-row*.09
            box(0,y,z,10,.16,.47,5)
            for i in range(-12,13):
                box(i*.397,y+.102,z,.092,.07,.45,1 if row%5==0 else 5)
    box(0,5.22,0,10.15,.27,.38,3)
    result['tiled-roof']=r.mesh('Red ridge tiles',palette)
    return result
