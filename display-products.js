async function fetchAndDisplayProducts() {
    const supabaseClient = window.supabaseClient;

    if (!supabaseClient) {
        console.error('Supabase client is not initialized yet.');
        return;
    }

    // We select everything from the 'products' table
    const { data: products, error } = await supabaseClient
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching products:', error.message);
        return;
    }

    // 2. Clear the grids first (to avoid duplicates)
    const grids = ['kitchenGrid', 'washroomorGrid', 'tilesGrid', 'othersGrid'];
    grids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.innerHTML = '';
        }
    });

    // 3. Loop through products and place them in the right section
    products.forEach((product) => {
        const categoryToGridMap = {
            'kitchen-ware': 'kitchenGrid',
            'washroom-ware': 'washroomorGrid',
            'tiles': 'tilesGrid',
            'others': 'othersGrid'
        };

        // We match the 'category' saved in the DB to the ID of your HTML grids
        const targetGrid = document.getElementById(categoryToGridMap[product.category]);

        if (targetGrid) {
            const safeTitle = product.title || 'Untitled Product';
            const safeDetails = product.details || '';
            const productHTML = `
                <div class="product-card" data-product-id="${product.id}">
                    <img src="${product.image_url}" alt="${safeTitle}" class="product-image">
                    <div class="product-details">
                        <h4>${safeTitle}</h4>
                        <p>${safeDetails}</p>
                        <div class="product-card-actions">
                            <button type="button" class="card-action-btn modify-btn">Modify</button>
                            <button type="button" class="card-action-btn remove-btn">Remove</button>
                        </div>
                    </div>
                </div>
            `;
            targetGrid.innerHTML += productHTML;
        }
    });
}

// Run this as soon as the page loads
window.addEventListener('load', fetchAndDisplayProducts);
