ASSETS FOLDER
Replace any placeholder picture with your own picture using the SAME file name
(keep the .png ending). The website updates by itself - no code changes needed.
Square pictures work best; they are cropped to fit the frame.

folders:
  home/        pictures used on the home page
  <wing>/      education, youth, ladies, bhajan, sewa
               card.png    = the card on the home page
               banner.png  = big picture at the top of the wing page
               gallery1-6  = the 6 pictures at the bottom of the wing page
  logo.png     header logo + browser tab icon

file list (recommended size):
bhajan/banner.png                1000x1000
bhajan/card.png                  800x800
bhajan/gallery1.png              800x800
bhajan/gallery2.png              800x800
bhajan/gallery3.png              800x800
bhajan/gallery4.png              800x800
bhajan/gallery5.png              800x800
bhajan/gallery6.png              800x800
education/banner.png             1000x1000
education/card.png               800x800
education/gallery1.png           800x800
education/gallery2.png           800x800
education/gallery3.png           800x800
education/gallery4.png           800x800
education/gallery5.png           800x800
education/gallery6.png           800x800
home/about.png                   1200x900
home/gallery1.png                800x800
home/gallery2.png                800x800
home/gallery3.png                800x800
home/gallery4.png                800x800
home/gallery5.png                800x800
home/gallery6.png                800x800
home/hero.png                    1000x1000
home/thought.png                 800x800
ladies/banner.png                1000x1000
ladies/card.png                  800x800
ladies/gallery1.png              800x800
ladies/gallery2.png              800x800
ladies/gallery3.png              800x800
ladies/gallery4.png              800x800
ladies/gallery5.png              800x800
ladies/gallery6.png              800x800
logo.png                         400x400
sewa/banner.png                  1000x1000
sewa/card.png                    800x800
sewa/gallery1.png                800x800
sewa/gallery2.png                800x800
sewa/gallery3.png                800x800
sewa/gallery4.png                800x800
sewa/gallery5.png                800x800
sewa/gallery6.png                800x800
youth/banner.png                 1000x1000
youth/card.png                   800x800
youth/gallery1.png               800x800
youth/gallery2.png               800x800
youth/gallery3.png               800x800
youth/gallery4.png               800x800
youth/gallery5.png               800x800
youth/gallery6.png               800x800

UPDATES / EVENTS pictures (1200x900, one per event card):
education/events/event1.png      1200x900
education/events/event2.png      1200x900
education/events/event3.png      1200x900
youth/events/event1.png          1200x900
youth/events/event2.png          1200x900
youth/events/event3.png          1200x900
ladies/events/event1.png         1200x900
ladies/events/event2.png         1200x900
ladies/events/event3.png         1200x900
bhajan/events/event1.png         1200x900
bhajan/events/event2.png         1200x900
bhajan/events/event3.png         1200x900
sewa/events/event1.png           1200x900
sewa/events/event2.png           1200x900
sewa/events/event3.png           1200x900
home/update1.png                 1200x900
home/update2.png                 1200x900
home/update3.png                 1200x900

To add more events: open the wing's .html file, copy one <article class="event"> block, paste it at the top, change the text, and put a new picture in that wing's events/ folder.

EVENT DETAIL PAGES: <wing>/event1.html to event3.html (e.g. youth/event1.html).
Each has a main picture (assets/<wing>/events/eventN.png) and 4 extra photos (eventN-1.png ... eventN-4.png, 800x600).
To add event 4: copy event3.html to event4.html, edit the text, add its pictures, then add a card for it in the wing page.

DAILY QUOTE (home page hero)
Folder: assets/home/quote/Quotation post/<month number> <Month name>/<Month name> (<day>).png
Example: assets/home/quote/Quotation post/1 January/January (1).png  ... January (31).png
         assets/home/quote/Quotation post/2 February/February (1).png ...
Picture size 1440x1080 (4:3), PNG. The home page shows the picture for today's date automatically.
