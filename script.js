const timelineItems = [
  {
    title: 'Welcome Gathering',
    time: '3:45 PM',
    description: 'Arrive, sign our guestbook, and enjoy a refreshing lavender lemonade.',
  },
  {
    title: 'Garden Ceremony',
    time: '4:30 PM',
    description: 'A heartfelt ceremony under the willow trees with our closest family and friends.',
  },
  {
    title: 'Sunset Cocktail Hour',
    time: '5:15 PM',
    description: 'Passed canapés, live acoustic music, and lawn games as the sun sets over the vines.',
  },
  {
    title: 'Dinner & Toasts',
    time: '6:30 PM',
    description: 'Seasonal farm-to-table dinner with thoughtful toasts and shared stories.',
  },
  {
    title: 'Dancing & Dessert',
    time: '8:00 PM',
    description: 'Celebrate on the dance floor with our favorite songs and sweet treats.',
  },
];

const storedResponses = JSON.parse(localStorage.getItem('rsvps') || '[]');

function renderTimeline() {
  const timeline = document.getElementById('timeline');
  timeline.innerHTML = timelineItems
    .map(
      (item) => `
        <article class="card">
          <div class="icon-circle">${item.time}</div>
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </article>
      `,
    )
    .join('');
}

function renderResponses(responses) {
  const container = document.getElementById('responseList');
  if (!responses.length) {
    container.innerHTML = '<p class="card">RSVPs will appear here after you submit.</p>';
    return;
  }

  container.innerHTML = responses
    .map(
      (response) => `
        <article class="card response-card">
          <div class="response-meta">
            <span class="badge">${response.attendance === 'yes' ? 'Attending' : 'Regretfully Declined'}</span>
            <span>${response.guests} ${response.guests === 1 ? 'guest' : 'guests'}</span>
          </div>
          <h4>${response.name}</h4>
          <p>${response.attendance === 'yes' ? 'We cannot wait to celebrate with you!' : 'We will miss you but appreciate your message.'}</p>
          <p><strong>Meal:</strong> ${response.meal}</p>
          ${response.notes ? `<p><strong>Notes:</strong> ${response.notes}</p>` : ''}
          <p class="footnote">Submitted ${response.email}</p>
        </article>
      `,
    )
    .join('');
}

function toggleConditionalFields(value) {
  document.querySelectorAll('.conditional').forEach((field) => {
    const shouldShow = field.dataset.show === value;
    field.style.maxHeight = shouldShow ? '300px' : '0px';
    field.style.opacity = shouldShow ? '1' : '0';
    field.tabIndex = shouldShow ? 0 : -1;
  });
}

function handleForm() {
  const form = document.getElementById('rsvpForm');
  const message = document.getElementById('formMessage');
  const attendanceInputs = form.elements['attendance'];

  attendanceInputs.forEach((input) => {
    input.addEventListener('change', () => toggleConditionalFields(input.value));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    message.textContent = '';
    message.className = 'form-message';

    const data = new FormData(form);
    const attendance = data.get('attendance');
    const name = data.get('name')?.trim();
    const email = data.get('email')?.trim();

    if (!name || !email) {
      message.textContent = 'Please include your name and email so we can stay in touch.';
      message.classList.add('error');
      return;
    }

    const response = {
      name,
      email,
      attendance,
      guests: attendance === 'yes' ? Number(data.get('guests')) || 1 : 0,
      meal: attendance === 'yes' ? data.get('meal') || "Chef's Tasting" : 'N/A',
      notes: data.get('notes')?.trim(),
      createdAt: new Date().toISOString(),
    };

    storedResponses.unshift(response);
    localStorage.setItem('rsvps', JSON.stringify(storedResponses));
    renderResponses(storedResponses);
    emailHosts(response);

    message.textContent = attendance === 'yes' ? 'Thank you! Your RSVP has been saved.' : 'Thank you for letting us know. You will be with us in spirit!';
    message.classList.add('success');
    form.reset();
    attendanceInputs[0].checked = true;
    toggleConditionalFields('yes');
  });
}

function emailHosts(response) {
  const subject = encodeURIComponent(`RSVP: ${response.name}`);
  const lines = [
    `Name: ${response.name}`,
    `Email: ${response.email}`,
    `Attendance: ${response.attendance === 'yes' ? 'Attending' : 'Not attending'}`,
    `Guests (including main guest): ${response.guests}`,
    `Meal preference: ${response.meal}`,
    response.notes ? `Notes: ${response.notes}` : null,
    `Submitted: ${new Date(response.createdAt).toLocaleString()}`,
  ].filter(Boolean);

  const body = encodeURIComponent(lines.join('\n'));
  const mailto = `mailto:rhm.arif27@gmail.com?subject=${subject}&body=${body}`;

  // Open in a new window so the form state stays intact even if the email client fails to open.
  window.open(mailto, '_blank');
}

function seedMockResponses() {
  if (storedResponses.length) return;
  const mock = [
    {
      name: 'Olivia Martinez',
      email: 'olivia@example.com',
      attendance: 'yes',
      guests: 2,
      meal: 'Herb Roasted Chicken',
      notes: 'No dairy for Luis, please.',
      createdAt: new Date().toISOString(),
    },
    {
      name: 'Jackson Lee',
      email: 'jackson@example.com',
      attendance: 'no',
      guests: 0,
      meal: 'N/A',
      notes: 'Sending love from New York!',
      createdAt: new Date().toISOString(),
    },
  ];
  storedResponses.push(...mock);
  localStorage.setItem('rsvps', JSON.stringify(storedResponses));
}

function init() {
  renderTimeline();
  seedMockResponses();
  renderResponses(storedResponses);
  toggleConditionalFields('yes');
  handleForm();
}

window.addEventListener('DOMContentLoaded', init);