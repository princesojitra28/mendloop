insert into challenges (slug,title,description,context,issues,rules,language,difficulty,time_limit_min,skills,published) values
('night-shift-library','The Night Shift Library',
 'Fix the checkout system of a small library before it opens.',
 'A volunteer wrote six small modules last night. Each one has a bug.',
 E'- Books are listed in the wrong order\n- The waiting list changes when someone only looks at it\n- Late fees look like 2010 instead of 30\n- The first shelf is reported missing\n- Every reminder names the same person\n- Member names show as undefined',
 E'Fix the unlocked files.\nDo not edit README.md or check.js.\nKeep the function names the same.',
 'JavaScript','beginner',30,array['sorting','arrays','closures','async'],true),
('ticket-window','Ticket Window Trouble','Placeholder for testing filters.','','','',
 'Python','intermediate',45,array['loops','dictionaries'],true),
('greenhouse-sensors','Greenhouse Sensors','Placeholder for testing filters.','','','',
 'TypeScript','advanced',60,array['types','async'],true);
