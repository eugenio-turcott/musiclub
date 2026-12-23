// Artist/label uploads checked against descriptions that identify the album.
// URLs are their public provenance. Exact aliases do not merge catalog editions.
export const annual2026Videos=[
  ['Tinashe','Popstar','Melatonin','Zh4t2TaeA38'],
  ['Phoebe Bridgers','Lost Weekend','Lost Weekend','5x3fpZfKwwY'],
  ['Olivia Rodrigo','you seem pretty sad for a girl so in love','drop dead','78wrful9cVU'],
  ['underscores','U','Tell Me (U Want It)','i_gkcxgNCM8'],
  ['Kelela','new avatar','the bridge (feat. PinkPantheress)','PVGVoT339-c'],
  ['Boards of Canada','Inferno','Introit','Xm67aHmN2wo'],
  ['Slayyyter','WOR$T GIRL IN AMERICA','$T. LOSER','3sfk5MQ9XQk',['WOR$T GIRL IN AMERICA / wor$t man in america']],
  ['Charli xcx','Music, Fashion, Film','Music, Fashion, Film · Película oficial','hyEFDYzRYRg',[],'film'],
  ['Aldous Harding','Train on the Island','Coats','cWJSi1qLWzE'],
  ['Fontaines D.C.','Dopamine Chamber','Japan','GPNbnromGgk'],
  ['PISS','you made me / skin on linen','time loop at hot slit','s756Cez7pTU'],
  ['Neurosis','An Undying Love for a Burning World','Last Light','OHHU5Eba9xw'],
  ['Wendy Eisenberg','Wendy Eisenberg','Vanity Paradox','ga4_tFYY_Iw'],
  ["L'Rain",'fata morgana','elmyra','PIJWnnQLVXA'],
  ['Mandy, Indiana','URGH','Cursive','BUn7Cu74pWI'],
  ['Tara Clerkin Trio','Somewhere Good','Somewhere Good','LS7umfhdJdw'],
  ['Fine','Jazz Dreams','Everything in the shade','W8o7HkVQkME'],
  ['Ratboys',"Singin' to an Empty Chair","What's Right?",'-6OiASeY-As'],
  ['Madonna','CONFESSIONS II','CONFESSIONS II · Película oficial','yJtckcMHM2g',[],'film'],
  ['@','Autosmile','Autosmile','RUkIRiSQtK8'],
].map(([artist,album,track,id,aliases=[],kind='track'])=>({artist,album,track,url:`https://www.youtube.com/watch?v=${id}`,aliases,kind}));
