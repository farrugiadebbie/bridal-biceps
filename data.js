// Content that rarely changes. The weekly plan itself lives in the database (collection "plan").
const WEDDING='2027-11-13';
const ROLES={bride:'Bride',groom:'Groom',moh:'Maid of honour',maid:'Bridesmaid',cheer:'Bridesmaid',guest:'Bridesmaid',squad:'Cheer squad'};
const LEVELS=[[0,'Kitten'],[10,'Alley cat'],[30,'House panther'],[60,'Bobcat'],[100,'Lynx'],[160,'Puma'],[240,'Lioness']];
const CLASSES=['Pilates','Yoga','Spin','Barre','Swimming','Dance','Other class'];
// n name, id Hevy exercise id, g muscle group, p place, r reps ("s" = seconds), t tip
const LIB=[
{n:'Bicep Curl (Dumbbell)',id:'37FCC2BB',g:'bi',p:'both',r:'10-12',t:'Elbows glued to your ribs. Lower for three slow counts.'},
{n:'Hammer Curl (Dumbbell)',id:'7E3BC8B6',g:'bi',p:'both',r:'10-12',t:'Thumbs up, no swinging.'},
{n:'Bicep Curl (Cable)',id:'ADA8623C',g:'bi',p:'gym',r:'12-15',t:'Keep tension at the bottom.'},
{n:'Triceps Rope Pushdown',id:'94B7239B',g:'tri',p:'gym',r:'12-15',t:'Split the rope at the bottom and squeeze.'},
{n:'Overhead Triceps Extension (Cable)',id:'B5EFBF9C',g:'tri',p:'gym',r:'10-12',t:'Ribs down, elbows pointing forward.'},
{n:'Triceps Kickback (Dumbbell)',id:'6127A3AD',g:'tri',p:'both',r:'12-15',t:'Go light. Upper arm stays still.'},
{n:'Skullcrusher (Dumbbell)',id:'68F8A292',g:'tri',p:'both',r:'10-12',t:'Lie on the floor or a bench and lower slowly beside your ears.'},
{n:'Shoulder Press (Dumbbell)',id:'878CD1D0',g:'sh',p:'both',r:'10-12',t:'Brace your tummy, press up without arching.'},
{n:'Lateral Raise (Dumbbell)',id:'422B08F1',g:'sh',p:'both',r:'12-15',t:'Lift to shoulder height, soft elbows, light weights.'},
{n:'Arnold Press (Dumbbell)',id:'A69FF221',g:'sh',p:'both',r:'8-10',t:'Rotate smoothly as you press.'},
{n:'Shoulder Taps',id:'502FCE31',g:'sh',p:'both',r:'16-20',t:'Hips still. Knees down is fine.'},
{n:'Lat Pulldown (Cable)',id:'6A6C31A5',g:'back',p:'gym',r:'10-12',t:'Pull elbows to your back pockets.'},
{n:'Seated Cable Row - V Grip (Cable)',id:'0393F233',g:'back',p:'gym',r:'10-12',t:'Chest tall, pause at your waist.'},
{n:'Bent Over Row (Dumbbell)',id:'23E92538',g:'back',p:'both',r:'12-15',t:'Flat back, pull towards your hips.'},
{n:'Band Pullaparts',id:'E8D86EE8',g:'back',p:'home',r:'15-20',t:'Great for standing tall in photos. Needs a band.'},
{n:'Kneeling Push Up',id:'B74A95BB',g:'chest',p:'both',r:'8-12',t:'Straight line from knees to head.'},
{n:'Floor Press (Dumbbell)',id:'756EE329',g:'chest',p:'home',r:'10-12',t:'Touch your upper arms to the floor gently.'},
{n:'Chest Press (Machine)',id:'7EB3F7C3',g:'chest',p:'gym',r:'10-12',t:'Shoulders down and back.'},
{n:'Plank',id:'C6C9B8A0',g:'core',p:'both',r:'30s',t:'Squeeze your glutes and breathe.'},
{n:'Dead Bug',id:'D8911FC4',g:'core',p:'both',r:'10-16',t:'Lower back pressed into the floor.'},
{n:'Mountain Climber',id:'F49E31D6',g:'core',p:'both',r:'20-30',t:'Hands under shoulders, quick feet.'},
{n:'Goblet Squat',id:'3D0C7C75',g:'legs',p:'both',r:'10-12',t:'Sit between your heels, chest up.'},
{n:'Romanian Deadlift (Dumbbell)',id:'72CFFAD5',g:'legs',p:'both',r:'10-12',t:'Push your hips back, weights close to your legs.'},
{n:'Glute Bridge',id:'CDA23948',g:'legs',p:'both',r:'12-15',t:'Pause and squeeze at the top.'}];
const FOCUS={arms:['bi','tri','sh','tri','bi','back','chest','sh'],armscore:['bi','tri','core','sh','core','tri','bi','back'],full:['legs','back','tri','bi','legs','sh','core','chest']};
const TITLES={arms:['Nine Lives Arms','Claws Out Arms','Paw Pump'],armscore:['Purr and Plank','Cat Burglar Core','Sleek and Strong'],full:['Full Pounce','Zoomies','Top to Tail']};
const CHALLENGES=[
{n:'Plank like a loaf',u:'seconds',h:'Longest single plank this week. Knees down counts.'},
{n:'Wall press-up week',u:'press-ups',h:'Total for the week, any style: wall, knees or full.'},
{n:'Bean tin curls',u:'curls',h:'Total curls with whatever is in the cupboard.'},
{n:'Zoomies',u:'minutes',h:'Total minutes of walking, dancing or running.'},
{n:'Cat stretch club',u:'minutes',h:'Total minutes of stretching, morning or night.'},
{n:'Shoulder tap showdown',u:'taps',h:'Total shoulder taps this week.'}];
const MEALS=[
{k:'Breakfast',v:1,n:'Greek yoghurt, berries and oats',g:20,d:'200 g strained yoghurt, a handful of berries, three spoons of oats.'},
{k:'Breakfast',v:1,n:'Eggs on toast with tomatoes',g:19,d:'Two eggs, one or two slices of wholegrain toast, fresh tomatoes.'},
{k:'Breakfast',v:1,n:'Overnight protein oats',g:25,d:'Oats and milk with a scoop of protein powder, left in the fridge overnight.'},
{k:'Lunch',v:0,n:'Tuna and bean salad',g:32,d:'A tin of tuna, half a tin of white beans, cucumber, capers, olive oil and lemon.'},
{k:'Lunch',v:1,n:'Lentil soup with cheese toast',g:22,d:'A big bowl of lentils with one slice of cheese on toast.'},
{k:'Lunch',v:0,n:'Chicken and hummus wrap',g:35,d:'A palm-sized piece of chicken, hummus and crunchy salad.'},
{k:'Dinner',v:0,n:'Baked fish, potatoes and greens',g:33,d:'A fillet of white fish or salmon, roast potatoes, half a plate of vegetables.'},
{k:'Dinner',v:1,n:'Tofu and pepper stir-fry',g:24,d:'Half a block of firm tofu, peppers, broccoli and rice.'},
{k:'Dinner',v:0,n:'Turkey bolognese',g:36,d:'Lean mince in tomato sauce with pasta and a side salad.'},
{k:'Snack',v:1,n:'Cottage cheese on crackers',g:14,d:'Half a tub with sliced cucumber and black pepper.'},
{k:'Snack',v:1,n:'Boiled egg and an apple',g:6,d:'Easy to carry to the gym.'},
{k:'Snack',v:1,n:'Roasted chickpeas',g:8,d:'A small bowl, baked with paprika until crunchy.'}];
const TIPS=['Consistency beats intensity. Three ordinary sessions win over one heroic one.','When the last two reps stop feeling hard, go up one small dumbbell.','Rest days are when arms grow. Naps are training. Trust a cat.','Slow on the way down. That is where the good stuff happens.','Lay your kit out tonight and future you has no excuse.','Posture check: shoulders down, neck long, whiskers proud.','A ten-minute session still earns a paw print.'];
