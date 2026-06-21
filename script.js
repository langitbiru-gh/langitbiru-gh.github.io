document.addEventListener('DOMContentLoaded', () => {
    // Set current year in footer
    document.getElementById('year').textContent = new Date().getFullYear();

    const portfolioContainer = document.getElementById('portfolio-container');
    const loadingElement = document.getElementById('loading');

    // Fetch portfolio data
    fetch('portofolio.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load portfolio data');
            }
            return response.json();
        })
        .then(data => {
            // Remove loading indicator
            if (loadingElement) {
                loadingElement.remove();
            }

            // Render each portfolio item
            data.forEach(project => {
                const card = document.createElement('div');
                card.className = 'wireframe-card p-6 h-full';

                // Format URL displays to remove https:// for cleaner look
                const displayUrl = project.url ? project.url.replace(/^https?:\/\//, '') : '';
                
                let linksHtml = '';
                
                if (project.url) {
                    linksHtml += `
                        <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="wireframe-button px-4 py-2 font-bold text-sm inline-flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                            Visit
                        </a>
                    `;
                }

                if (project.repo_url) {
                    linksHtml += `
                        <a href="${project.repo_url}" target="_blank" rel="noopener noreferrer" class="wireframe-button px-4 py-2 font-bold text-sm inline-flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                            Code
                        </a>
                    `;
                }

                card.innerHTML = `
                    <div class="flex-grow">
                        <h3 class="text-2xl font-bold mb-2">${project.name}</h3>
                        <div class="wireframe-divider"></div>
                        <p class="text-gray-800 font-medium leading-relaxed mb-4">${project.description}</p>
                    </div>
                    <div class="mt-auto pt-4 flex flex-wrap gap-3">
                        ${linksHtml}
                    </div>
                `;

                portfolioContainer.appendChild(card);
            });
        })
        .catch(error => {
            console.error('Error fetching portfolio:', error);
            if (loadingElement) {
                loadingElement.innerHTML = `
                    <span class="text-red-600 font-bold">Error loading projects.</span><br>
                    <span class="text-sm font-medium">Please ensure portofolio.json exists and is valid.</span>
                `;
            }
        });
});
