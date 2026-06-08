// XML Data Storage with localStorage persistence
let xmlDoc = loadEventsFromStorage();

function createInitialXML() {
    const parser = new DOMParser();
    const xmlString = `<?xml version="1.0" encoding="UTF-8"?>
    <events>
        <event>
            <date>2025-11-05</date>
            <time>14:00</time>
            <location>City Park</location>
            <description>Community Picnic - Join us for food and fun!</description>
        </event>
        <event>
            <date>2025-11-12</date>
            <time>18:30</time>
            <location>Town Hall</location>
            <description>Town Meeting - Discuss community projects</description>
        </event>
        <event>
            <date>2025-11-20</date>
            <time>10:00</time>
            <location>Library</location>
            <description>Book Fair - Great books and authors</description>
        </event>
    </events>`;
    return parser.parseFromString(xmlString, "text/xml");
}

function loadEventsFromStorage() {
    const storedEvents = localStorage.getItem('calendarEvents');
    if (storedEvents) {
        const parser = new DOMParser();
        return parser.parseFromString(storedEvents, "text/xml");
    } else {
        return createInitialXML();
    }
}

function saveEventsToStorage() {
    const serializer = new XMLSerializer();
    const xmlString = serializer.serializeToString(xmlDoc);
    localStorage.setItem('calendarEvents', xmlString);
}

// XSLT Transformation
function transformXMLToHTML() {
    const xsltString = `<?xml version="1.0" encoding="UTF-8"?>
    <xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
        <xsl:template match="/">
            <div>
                <xsl:for-each select="events/event">
                    <div class="event-item" data-date="{date}">
                        <span class="event-time"><xsl:value-of select="time"/></span>
                        <xsl:value-of select="substring(description, 1, 30)"/>...
                    </div>
                </xsl:for-each>
            </div>
        </xsl:template>
    </xsl:stylesheet>`;

    const parser = new DOMParser();
    const xsltDoc = parser.parseFromString(xsltString, "text/xml");
    const xsltProcessor = new XSLTProcessor();
    xsltProcessor.importStylesheet(xsltDoc);
    
    return xsltProcessor;
}

// Generate Calendar
function generateCalendar() {
    const calendarBody = document.getElementById('calendarBody');
    calendarBody.innerHTML = '';

    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    // Calculate first day of the month (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();

    // Calculate days in the month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    // Update header
    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];
    document.getElementById('monthYear').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    let date = 1;
    let rows = Math.ceil((firstDay + daysInMonth) / 7);

    for (let i = 0; i < rows; i++) {
        const row = document.createElement('tr');
        
        for (let j = 0; j < 7; j++) {
            const cell = document.createElement('td');
            
            if (i === 0 && j < firstDay) {
                cell.innerHTML = '';
            } else if (date > daysInMonth) {
                cell.innerHTML = '';
            } else {
                const dayNumber = document.createElement('div');
                dayNumber.className = 'day-number';
                dayNumber.textContent = date;
                cell.appendChild(dayNumber);
                
                // Add events for this date
                const currentDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
                const events = xmlDoc.querySelectorAll('event');
                let hasEvents = false;
                
                events.forEach(event => {
                    const eventDate = event.querySelector('date').textContent;
                    if (eventDate === currentDate) {
                        hasEvents = true;
                        const eventDiv = document.createElement('div');
                        eventDiv.className = 'event-item';
                        
                        const time = event.querySelector('time').textContent;
                        const desc = event.querySelector('description').textContent;
                        
                        eventDiv.innerHTML = `<span class="event-time">${time}</span>${desc.substring(0, 25)}...`;
                        eventDiv.onclick = () => showEventDetails(event);
                        cell.appendChild(eventDiv);
                    }
                });
                
                if (hasEvents) {
                    cell.classList.add('event-day');
                }
                
                date++;
            }
            
            row.appendChild(cell);
        }
        
        calendarBody.appendChild(row);
    }
}

function showEventDetails(event) {
    const date = event.querySelector('date').textContent;
    const time = event.querySelector('time').textContent;
    const location = event.querySelector('location').textContent;
    const description = event.querySelector('description').textContent;
    
    alert(`Event Details:\n\nDate: ${date}\nTime: ${time}\nLocation: ${location}\nDescription: ${description}`);
}

// Form Validation
document.getElementById('eventForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    let isValid = true;
    
    // Get form values
    const date = document.getElementById('eventDate').value;
    const time = document.getElementById('eventTime').value;
    const location = document.getElementById('eventLocation').value.trim();
    const description = document.getElementById('eventDescription').value.trim();
    
    // Reset errors
    document.querySelectorAll('.error').forEach(error => error.classList.remove('show'));
    
    // Validate date
    if (!date) {
        document.getElementById('dateError').classList.add('show');
        isValid = false;
    }
    
    // Validate time
    if (!time) {
        document.getElementById('timeError').classList.add('show');
        isValid = false;
    }
    
    // Validate location
    if (!location) {
        document.getElementById('locationError').classList.add('show');
        isValid = false;
    }
    
    // Validate description
    if (!description) {
        document.getElementById('descriptionError').classList.add('show');
        isValid = false;
    }
    
    // If valid, add event to XML
    if (isValid) {
        addEventToXML(date, time, location, description);
        
        // Show success message
        const successMsg = document.getElementById('successMessage');
        successMsg.classList.add('show');
        setTimeout(() => successMsg.classList.remove('show'), 3000);
        
        // Reset form
        this.reset();
        
        // Regenerate calendar
        generateCalendar();
    }
});

function addEventToXML(date, time, location, description) {
    const eventsRoot = xmlDoc.querySelector('events');
    const newEvent = xmlDoc.createElement('event');

    const dateElement = xmlDoc.createElement('date');
    dateElement.textContent = date;
    newEvent.appendChild(dateElement);

    const timeElement = xmlDoc.createElement('time');
    timeElement.textContent = time;
    newEvent.appendChild(timeElement);

    const locationElement = xmlDoc.createElement('location');
    locationElement.textContent = location;
    newEvent.appendChild(locationElement);

    const descriptionElement = xmlDoc.createElement('description');
    descriptionElement.textContent = description;
    newEvent.appendChild(descriptionElement);

    eventsRoot.appendChild(newEvent);

    // Save to localStorage after adding
    saveEventsToStorage();
}

// Initialize calendar on page load
generateCalendar();
