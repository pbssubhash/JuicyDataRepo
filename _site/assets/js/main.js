// OS Tab Switching for Detail Pages
document.addEventListener('DOMContentLoaded', function () {
  // Handle OS tabs on detail pages
  const osTabs = document.querySelectorAll('.os-tab');
  const osPanels = document.querySelectorAll('.os-panel');

  osTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      const targetOS = this.getAttribute('data-os');

      // Update active tab
      osTabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');

      // Update active panel
      osPanels.forEach(panel => {
        if (panel.getAttribute('data-os') === targetOS) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
    });
  });

  // Search and Filter functionality for index page
  const searchInput = document.getElementById('searchInput');
  const osFilter = document.getElementById('osFilter');
  const abuseFilter = document.getElementById('abuseFilter');
  const entryRows = document.querySelectorAll('.entry-row');

  if (searchInput && osFilter && abuseFilter) {
    // Search functionality
    searchInput.addEventListener('input', filterEntries);
    osFilter.addEventListener('change', filterEntries);
    abuseFilter.addEventListener('change', filterEntries);

    function filterEntries() {
      const searchTerm = searchInput.value.toLowerCase();
      const selectedOS = osFilter.value;
      const selectedAbuse = abuseFilter.value;

      entryRows.forEach(row => {
        const title = row.getAttribute('data-title');
        const description = row.getAttribute('data-description');
        const tags = row.getAttribute('data-tags');
        const abuseLevel = row.getAttribute('data-abuse');
        const locationWindows = row.getAttribute('data-location-windows').toLowerCase();
        const locationLinux = row.getAttribute('data-location-linux').toLowerCase();
        const locationMacos = row.getAttribute('data-location-macos').toLowerCase();

        // Check search match
        let searchMatch = false;

        // Hashtag search - if search starts with #, only search tags
        if (searchTerm.startsWith('#')) {
          const hashtag = searchTerm.substring(1); // Remove the # prefix
          // Split tags and check for exact match (case-insensitive)
          const tagArray = tags.split(',').map(t => t.trim().toLowerCase());
          searchMatch = hashtag === '' || tagArray.includes(hashtag);
        } else {
          // Normal search - search all fields
          searchMatch = searchTerm === '' ||
            title.includes(searchTerm) ||
            description.includes(searchTerm) ||
            tags.includes(searchTerm) ||
            locationWindows.includes(searchTerm) ||
            locationLinux.includes(searchTerm) ||
            locationMacos.includes(searchTerm);
        }

        // Check OS match - filter by OS if specific OS selected
        let osMatch = true;
        if (selectedOS !== 'all') {
          if (selectedOS === 'windows') {
            osMatch = locationWindows !== 'n/a';
          } else if (selectedOS === 'linux') {
            osMatch = locationLinux !== 'n/a';
          } else if (selectedOS === 'macos') {
            osMatch = locationMacos !== 'n/a';
          }
        }

        // Check abuse level match
        const abuseMatch = selectedAbuse === 'all' || abuseLevel === selectedAbuse;

        // Show/hide row
        if (searchMatch && abuseMatch && osMatch) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    }
  }
});

// Global function for hashtag filtering
function filterByHashtag(tag) {
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.value = '#' + tag;
    // Trigger the input event to activate the filter
    searchInput.dispatchEvent(new Event('input'));
  }
}

// Global function for copying paths to clipboard
function copyToClipboard(text) {
  // Use the modern Clipboard API
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showCopyFeedback(event.target, text);
    }).catch(err => {
      console.error('Failed to copy:', err);
      // Fallback to older method
      fallbackCopyToClipboard(text);
    });
  } else {
    // Fallback for older browsers
    fallbackCopyToClipboard(text);
  }
}

// Fallback copy method for older browsers
function fallbackCopyToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.left = '-999999px';
  document.body.appendChild(textArea);
  textArea.select();
  try {
    document.execCommand('copy');
    showCopyFeedback(event.target, text);
  } catch (err) {
    console.error('Fallback copy failed:', err);
  }
  document.body.removeChild(textArea);
}

// Show visual feedback when path is copied
function showCopyFeedback(element, text) {
  // Create tooltip
  const tooltip = document.createElement('div');
  tooltip.className = 'copy-tooltip';
  tooltip.textContent = '✓ Copied!';

  // Position tooltip near the clicked element
  const rect = element.getBoundingClientRect();
  tooltip.style.position = 'fixed';
  tooltip.style.left = rect.left + 'px';
  tooltip.style.top = (rect.top - 30) + 'px';

  document.body.appendChild(tooltip);

  // Add highlight to the code element
  element.classList.add('copied');

  // Remove tooltip and highlight after animation
  setTimeout(() => {
    tooltip.remove();
    element.classList.remove('copied');
  }, 1500);
}
