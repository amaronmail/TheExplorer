from pathlib import Path
p=Path('/mnt/data/sitework/index.html')
s=p.read_text()
s=s.replace('<html lang="en" data-theme="pc" data-palette="bright">','<html lang="en" data-theme="night" data-palette="night">')
s=s.replace('<meta name="theme-color" content="#f3eddd">','<meta name="theme-color" content="#071a24">')
s=s.replace('styles.css?v=85','styles.css?v=120')
s=s.replace('script.js?v=38','script.js?v=39')
s=s.replace('<h1>Across the<br>seas &amp; <em>southern stars.</em></h1>','<h1>THE WORLD IS<br><em>YOUR PLAYGROUND.</em></h1>')
s=s.replace('A MODERN VOYAGE, DRAWN BY HAND','YOUR NEXT STORY STARTS HERE')
s=s.replace('From the busy lanes of Saigon to the island shores of Batam—one curious traveller\'s passage through Vietnam, Thailand, Malaysia and Indonesia.','Four countries. Eight unforgettable stops. One real journey across Southeast Asia. Find your next obsession, plan your route and come explore with Askamar.')
s=s.replace('Trace the journey','EXPLORE THE JOURNEY')
s=s.replace('FIELD JOURNAL No. 01','ASKAMAR TRAVEL CLUB · VOL. 01')
s=s.replace('FIVE COUNTRIES · ONE OPEN ROAD','SOUTHEAST ASIA · LET’S GO')
s=s.replace('BEGINNING IN SAIGON','STARTING IN SAIGON')
s=s.replace('THE PASSAGE BEGINS','YOUR ADVENTURE STARTS')
s=s.replace('OLD COURAGE. NEW HORIZONS.','LESS SCROLLING. MORE EXPLORING.')
s=s.replace('Every great passage<br>begins with <em>a question.</em>','Got a passport?<br><em>Let’s make memories.</em>')
s=s.replace('One passage.<br><em>Eight chapters.</em>','One epic route.<br><em>Eight iconic stops.</em>')
s=s.replace('A route made for seeing the in-between: city mornings, long-distance miles, border crossings and an island landing. Follow the line south and east.','Not just pins on a map. This is the real route: buzzing cities, border crossings, long rides, local food and an island finale. Pick a stop and start exploring.')
s=s.replace('THE TRAVELLER\'S LOG','THE ADVENTURE MAP')
s=s.replace('THE MAP IS ONLY THE BEGINNING','YOUR NEXT ADVENTURE IS OUT THERE')
s=s.replace('Your turn to<br><em>find the horizon.</em>','MAKE YOUR<br><em>own way out there.</em>')
s=s.replace('Explore on <em>','WATCH THE JOURNEY ON <em>')
s=s.replace('Choose a video to watch it on YouTube.','The Southeast Asia series is rolling out one country at a time. New videos will appear here as soon as they go live.')
# Add country-series teaser cards before the existing archive video grid.
needle='      <div class="youtube-video-grid">'
insert='''      <div class="series-intro"><span class="series-live-dot"></span><span>THE SOUTHEAST ASIA SERIES</span><span class="series-intro-note">NEW EPISODES DROPPING DAILY</span></div>
      <div class="country-video-grid" aria-label="Southeast Asia country video series">
        <a class="country-video-card vietnam" href="https://www.youtube.com/@askamar" target="_blank" rel="noopener noreferrer"><img src="images/cities/ho-chi-minh-city.jpg" alt="Ho Chi Minh City, Vietnam" loading="lazy"><span class="country-video-shade"></span><span class="country-video-copy"><small>EPISODE SERIES · 01</small><strong>VIETNAM</strong><em>Saigon to the sea</em><b>VIDEOS LANDING SOON ↗</b></span></a>
        <a class="country-video-card thailand" href="https://www.youtube.com/@askamar" target="_blank" rel="noopener noreferrer"><img src="images/cities/bangkok.jpg" alt="Bangkok, Thailand" loading="lazy"><span class="country-video-shade"></span><span class="country-video-copy"><small>EPISODE SERIES · 02</small><strong>THAILAND</strong><em>City lights &amp; long rides</em><b>VIDEOS LANDING SOON ↗</b></span></a>
        <a class="country-video-card malaysia" href="https://www.youtube.com/@askamar" target="_blank" rel="noopener noreferrer"><img src="images/cities/kuala-lumpur.jpg" alt="Kuala Lumpur, Malaysia" loading="lazy"><span class="country-video-shade"></span><span class="country-video-copy"><small>EPISODE SERIES · 03</small><strong>MALAYSIA</strong><em>Crossing into new stories</em><b>VIDEOS LANDING SOON ↗</b></span></a>
        <a class="country-video-card indonesia" href="https://www.youtube.com/@askamar" target="_blank" rel="noopener noreferrer"><img src="images/cities/batam.jpg" alt="Batam, Indonesia" loading="lazy"><span class="country-video-shade"></span><span class="country-video-copy"><small>EPISODE SERIES · 04</small><strong>INDONESIA</strong><em>Island life, here we come</em><b>VIDEOS LANDING SOON ↗</b></span></a>
      </div>
      <div class="archive-heading"><span>FROM THE CHANNEL ARCHIVE</span><span>MORE TRAVEL &amp; ADVENTURE VIDEOS</span></div>
'''
s=s.replace(needle,insert+needle,1)
p.write_text(s)

# Set the initial theme state consistently with the dark-first refreshed experience.
js=Path('/mnt/data/sitework/script.js')
t=js.read_text().replace('let selectedTheme = "pc";','let selectedTheme = "night";').replace('yearElement.textContent = new Date().getFullYear();','yearElement.textContent = new Date().getFullYear();\napplyTheme("night");')
js.write_text(t)
