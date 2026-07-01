document.addEventListener('DOMContentLoaded', () => {
    // Set current year in footer
    document.getElementById('year').textContent = new Date().getFullYear();

    const portfolioContainer = document.getElementById('portfolio-container');
    const loadingElement = document.getElementById('loading');
    const searchInput = document.getElementById('search-input');
    const categoryFiltersContainer = document.getElementById('category-filters');
    const activeTagContainer = document.getElementById('active-tag-container');
    const activeTagBadge = document.getElementById('active-tag-badge');
    const clearTagButton = document.getElementById('clear-tag-button');

    let projects = [];
    let selectedCategory = 'all';
    let selectedTag = '';
    let searchQuery = '';

    // Fetch portfolio data
    fetch('portofolio.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to load portfolio data');
            }
            return response.json();
        })
        .then(data => {
            projects = data;
            
            // Remove loading indicator
            if (loadingElement) {
                loadingElement.remove();
            }

            // Generate category filter buttons dynamically
            generateCategoryButtons();

            // Set up search and clear-tag listeners
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.toLowerCase().trim();
                renderProjects();
            });

            clearTagButton.addEventListener('click', () => {
                selectedTag = '';
                renderProjects();
            });

            // Initial render
            renderProjects();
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

    // Helper to generate category filter buttons dynamically
    function generateCategoryButtons() {
        // Extract unique categories
        const categories = ['all', ...new Set(projects.map(p => p.category).filter(Boolean))];
        
        // Clear except the "All" button
        categoryFiltersContainer.innerHTML = '';
        
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `wireframe-button px-3 py-1.5 font-bold text-xs uppercase ${cat === selectedCategory ? 'active' : ''}`;
            btn.setAttribute('data-category', cat);
            btn.textContent = cat;
            
            btn.addEventListener('click', () => {
                // Update selected category
                selectedCategory = cat;
                
                // Update active classes on buttons
                document.querySelectorAll('#category-filters button').forEach(b => {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                
                renderProjects();
            });
            
            categoryFiltersContainer.appendChild(btn);
        });
    }

    // Helper to map category name to its pastel CSS class
    function getPastelClass(category) {
        if (!category) return 'bg-pastel-default';
        const sanitized = category.toLowerCase().replace(/\s+/g, '-');
        return `bg-pastel-${sanitized}`;
    }

    // Core render function
    function renderProjects() {
        // Clear grid
        portfolioContainer.innerHTML = '';

        // Update tag filter display in UI
        if (selectedTag) {
            activeTagBadge.textContent = `--${selectedTag.replace(/\s+/g, '-')}`;
            activeTagContainer.classList.remove('hidden');
            activeTagContainer.classList.add('flex');
        } else {
            activeTagContainer.classList.remove('flex');
            activeTagContainer.classList.add('hidden');
        }

        // Filter projects
        const filteredProjects = projects.filter(project => {
            // Category check
            const matchesCategory = selectedCategory === 'all' || project.category === selectedCategory;
            
            // Tag check
            const matchesTag = !selectedTag || (project.tags && project.tags.includes(selectedTag));
            
            // Search query check (matches name, description, category, tags)
            let matchesSearch = true;
            if (searchQuery) {
                const name = project.name ? project.name.toLowerCase() : '';
                const desc = project.description ? project.description.toLowerCase() : '';
                const cat = project.category ? project.category.toLowerCase() : '';
                const tagsList = project.tags ? project.tags.map(t => t.toLowerCase()).join(' ') : '';
                
                matchesSearch = name.includes(searchQuery) || 
                                desc.includes(searchQuery) || 
                                cat.includes(searchQuery) || 
                                tagsList.includes(searchQuery);
            }
            
            return matchesCategory && matchesTag && matchesSearch;
        });

        // Display results or empty state message
        if (filteredProjects.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'col-span-full text-center py-12 wireframe-box p-6 bg-gray-50';
            noResults.innerHTML = `
                <h3 class="text-xl font-bold mb-2">No Projects Found</h3>
                <p class="text-gray-600 font-medium">Try clearing your filters or refining your search term.</p>
            `;
            portfolioContainer.appendChild(noResults);
            return;
        }

        // Render card elements
        filteredProjects.forEach(project => {
            const card = document.createElement('div');
            const categoryClass = getPastelClass(project.category);
            card.className = `wireframe-card h-full ${categoryClass}`;

            // Generate Tags UI
            let tagsHtml = '';
            if (project.tags && project.tags.length > 0) {
                tagsHtml = `<div class="flex flex-wrap gap-1.5 mb-4">`;
                project.tags.forEach(tag => {
                    const isActive = tag === selectedTag;
                    const displayTag = tag.replace(/\s+/g, '-');
                    tagsHtml += `<span class="tag-pill ${isActive ? 'active-tag bg-[#1a1a1a] text-white' : ''}" data-tag="${tag}">--${displayTag}</span>`;
                });
                tagsHtml += `</div>`;
            }

            // Generate Buttons / Status UI
            let footerHtml = '';
            if (project.status === 'coming-soon') {
                footerHtml = `
                    <div class="mt-auto pt-4 flex items-center justify-between">
                        <span class="coming-soon-badge">Coming Soon</span>
                    </div>
                `;
            } else {
                let linksHtml = '';
                if (project.url) {
                    linksHtml += `
                        <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="wireframe-button px-3 py-1.5 font-bold text-xs inline-flex items-center gap-1.5">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                            Visit
                        </a>
                    `;
                }

                if (project.repo_url) {
                    linksHtml += `
                        <a href="${project.repo_url}" target="_blank" rel="noopener noreferrer" class="wireframe-button px-3 py-1.5 font-bold text-xs inline-flex items-center gap-1.5">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                            Code
                        </a>
                    `;
                }

                footerHtml = `
                    <div class="mt-auto pt-4 flex flex-wrap gap-2">
                        ${linksHtml}
                    </div>
                `;
            }

            card.innerHTML = `
                <!-- Card window controls -->
                <div class="flex items-center justify-between px-3 py-1.5 border-b-2 border-wireframe-border bg-black/5 select-none">
                    <div class="flex items-center gap-1.5">
                        <span class="w-2.5 h-2.5 rounded-full bg-[#ff5f56] border border-wireframe-border"></span>
                        <span class="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] border border-wireframe-border"></span>
                        <span class="w-2.5 h-2.5 rounded-full bg-[#27c93f] border border-wireframe-border"></span>
                    </div>
                    <span class="text-[9px] font-bold text-gray-600 uppercase tracking-wider">${project.category || 'project'}</span>
                </div>
                
                <!-- Card content -->
                <div class="p-5 flex-grow flex flex-col justify-between">
                    <div>
                        <h3 class="text-xl font-bold tracking-tight mb-1">${project.name}</h3>
                        <div class="wireframe-divider"></div>
                        <p class="text-gray-800 font-semibold leading-relaxed mb-4 text-xs">${project.description}</p>
                    </div>
                    <div>
                        ${tagsHtml}
                        ${footerHtml}
                    </div>
                </div>
            `;

            // Attach event listeners to tag pills inside this card
            card.querySelectorAll('.tag-pill').forEach(pill => {
                pill.addEventListener('click', (e) => {
                    e.stopPropagation();
                    selectedTag = pill.getAttribute('data-tag');
                    renderProjects();
                });
            });

            portfolioContainer.appendChild(card);
        });
    }
});
