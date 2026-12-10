-- Idempotent seed for missions and badges.
insert into public.missions (id, world, world_order, mission_order, title, description, type, kind, target_value, tolerance_pct, unit) values
('ruler-1','Ruler Rookie',1,1,'Thumb Check','Guess how long your thumb is, then measure it!','length','guess',null,15,'cm'),
('ruler-2','Ruler Rookie',1,2,'Ten Centimeter Treasure','Find something that is 10 cm long.','length','find',10,10,'cm'),
('ruler-3','Ruler Rookie',1,3,'Pencil Power','Find an object about 15 cm long.','length','find',15,10,'cm'),
('ruler-4','Ruler Rookie',1,4,'Short Stuff','Find something about 5 cm long.','length','find',5,10,'cm'),
('guess-1','Guess Master',2,1,'Book Buddy','Guess how long your favorite book is, then measure it!','length','guess',null,15,'cm'),
('guess-2','Guess Master',2,2,'Phone Phenom','Guess the length of a phone, then check it.','length','guess',null,12,'cm'),
('guess-3','Guess Master',2,3,'Spoon Surprise','Guess how long a spoon is, then measure it.','length','guess',null,12,'cm'),
('guess-4','Guess Master',2,4,'Mug Mystery','Guess how tall a mug is, then measure it.','length','guess',null,10,'cm'),
('angle-1','Angle Hunter',3,1,'Corner Cop','Find a perfect 90 degree corner.','angle','find',90,8,'deg'),
('angle-2','Angle Hunter',3,2,'Sharp Spotter','Find a sharp angle under 45 degrees (aim for about 40).','angle','find',40,15,'deg'),
('angle-3','Angle Hunter',3,3,'Half Turn','Find a 180 degree straight angle.','angle','find',180,5,'deg'),
('angle-4','Angle Hunter',3,4,'Wide Open','Find an angle of about 120 degrees.','angle','find',120,10,'deg'),
('shape-1','Shape Builder',4,1,'Card Area','Find a rectangle with area about 50 square cm.','area','find',50,15,'cm2'),
('shape-2','Shape Builder',4,2,'Hundred Square','Find a rectangle with area about 100 square cm.','area','find',100,15,'cm2'),
('shape-3','Shape Builder',4,3,'Area Guess','Guess the area of a sticky note, then measure it.','area','guess',null,20,'cm2'),
('shape-4','Shape Builder',4,4,'Big Surface','Find a flat shape with area about 300 square cm.','area','find',300,15,'cm2')
on conflict (id) do update set world=excluded.world, world_order=excluded.world_order, mission_order=excluded.mission_order,
  title=excluded.title, description=excluded.description, type=excluded.type, kind=excluded.kind,
  target_value=excluded.target_value, tolerance_pct=excluded.tolerance_pct, unit=excluded.unit;

insert into public.badges (id, title, description, icon) values
('first-measure','First Measure','You finished your very first measurement!','ruler'),
('eagle-eye','Eagle Eye','Your estimate was within 5% of the real answer.','eagle'),
('angle-ace','Angle Ace','You aced an Angle Hunter mission with 3 stars.','angle'),
('shape-master','Shape Master','You completed every Shape Builder mission.','shape'),
('streak-3','3-Day Streak','You played 3 days in a row!','fire'),
('level-5','Level 5','You reached level 5. Awesome!','star')
on conflict (id) do update set title=excluded.title, description=excluded.description, icon=excluded.icon;
