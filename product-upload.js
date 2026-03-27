const uploadButtons = document.querySelectorAll('.section-upload-btn');
const cancelButtons = document.querySelectorAll('.btn-cancel[data-target-form]');
const uploadForms = document.querySelectorAll('.section-upload-form');

function isAdminUser() {
    return Boolean(window.isAdminLoggedIn);
}

uploadButtons.forEach((button) => {
    button.addEventListener('click', () => {
        if (!isAdminUser()) {
            return;
        }

        const formId = button.dataset.targetForm;
        const form = document.getElementById(formId);
        if (!form) {
            return;
        }

        form.classList.remove('hidden');
        const firstInput = form.querySelector('.upload-input[type="file"], .upload-input[type="text"], textarea.upload-input');
        if (firstInput) {
            firstInput.focus();
        }
    });
});

cancelButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const formId = button.dataset.targetForm;
        const form = document.getElementById(formId);
        if (!form) {
            return;
        }

        form.reset();
        form.classList.add('hidden');
    });
});

uploadForms.forEach((form) => {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!isAdminUser()) {
            return;
        }

        const supabaseClient = window.supabaseClient;
        if (!supabaseClient) {
            alert('Supabase client is not ready. Please refresh and login again.');
            return;
        }

        const category = form.closest('.category-section')?.id;
        const targetGridId = form.dataset.targetGrid;
        const targetGrid = document.getElementById(targetGridId);

        const fileInput = form.querySelector('input[type="file"]');
        const titleInput = form.querySelector('input[type="text"]');
        const detailsInput = form.querySelector('textarea');
        const saveBtn = form.querySelector('button[type="submit"]');

        const file = fileInput?.files?.[0];
        if (!file) {
            alert('Please select an image!');
            return;
        }

        saveBtn.disabled = true;
        saveBtn.textContent = 'Uploading...';

        try {
            const fileName = `${Date.now()}-${file.name}`;
            const { error: storageError } = await supabaseClient
                .storage
                .from('product-images')
                .upload(fileName, file);

            if (storageError) {
                throw storageError;
            }

            const { data: urlData } = supabaseClient
                .storage
                .from('product-images')
                .getPublicUrl(fileName);

            const imageUrl = urlData.publicUrl;
            const title = titleInput?.value.trim() || 'Untitled Product';
            const details = detailsInput?.value.trim() || 'No details provided.';

            const { data: insertedRow, error: dbError } = await supabaseClient
                .from('products')
                .insert([{
                    title,
                    details,
                    image_url: imageUrl,
                    category
                }])
                .select('id')
                .single();

            if (dbError) {
                throw dbError;
            }

            if (targetGrid) {
                const emptyState = targetGrid.querySelector('.empty-state');
                if (emptyState) {
                    emptyState.remove();
                }

                const card = document.createElement('article');
                card.className = 'product-upload-card';
                if (insertedRow?.id) {
                    card.dataset.productId = insertedRow.id;
                }
                card.innerHTML = `
                    <img src="${imageUrl}" alt="${title}">
                    <div class="product-upload-info">
                        <h3>${title}</h3>
                        <p>${details}</p>
                        <div class="product-card-actions">
                            <button type="button" class="card-action-btn modify-btn">Modify</button>
                            <button type="button" class="card-action-btn remove-btn">Remove</button>
                        </div>
                    </div>
                `;
                targetGrid.prepend(card);
            }

            form.reset();
            form.classList.add('hidden');
            alert('Product added successfully!');
        } catch (err) {
            console.error('Upload failed:', err.message || err);
            alert('Error: ' + (err.message || 'Upload failed'));
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save';
        }
    });
});

function ensureEmptyState(grid) {
    const existingCards = grid.querySelectorAll('.product-upload-card, .product-card');
    const hasEmptyState = !!grid.querySelector('.empty-state');

    if (existingCards.length === 0 && !hasEmptyState) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'No products yet. Upload pictures to add items.';
        grid.appendChild(empty);
    }
}

document.addEventListener('click', async (event) => {
    const actionButton = event.target.closest('.card-action-btn');
    if (!actionButton || !isAdminUser()) {
        return;
    }

    const card = actionButton.closest('.product-upload-card, .product-card');
    const grid = actionButton.closest('.products-upload-grid');
    if (!card || !grid) {
        return;
    }

    const supabaseClient = window.supabaseClient;
    const productId = card.dataset.productId;

    if (actionButton.classList.contains('remove-btn')) {
        if (productId && supabaseClient) {
            const { error } = await supabaseClient
                .from('products')
                .delete()
                .eq('id', productId);

            if (error) {
                alert('Error deleting product: ' + error.message);
                return;
            }
        }

        card.remove();
        ensureEmptyState(grid);
        return;
    }

    if (actionButton.classList.contains('modify-btn')) {
        const titleElement = card.querySelector('h3');
        const detailsElement = card.querySelector('p');
        const imageElement = card.querySelector('img');

        const currentTitle = titleElement ? titleElement.textContent : '';
        const currentDetails = detailsElement ? detailsElement.textContent : '';
        const newTitle = window.prompt('Edit product title:', currentTitle);
        if (newTitle === null) {
            return;
        }

        const newDetails = window.prompt('Edit product details:', currentDetails);
        if (newDetails === null) {
            return;
        }

        if (titleElement) {
            titleElement.textContent = newTitle.trim() || 'Untitled Product';
        }

        if (detailsElement) {
            detailsElement.textContent = newDetails.trim() || 'No details provided.';
        }

        if (productId && supabaseClient) {
            const { error } = await supabaseClient
                .from('products')
                .update({
                    title: titleElement ? titleElement.textContent : currentTitle,
                    details: detailsElement ? detailsElement.textContent : currentDetails
                })
                .eq('id', productId);

            if (error) {
                alert('Error updating product: ' + error.message);
                if (titleElement) {
                    titleElement.textContent = currentTitle;
                }
                if (detailsElement) {
                    detailsElement.textContent = currentDetails;
                }
                return;
            }
        }

        if (imageElement && titleElement) {
            imageElement.alt = titleElement.textContent;
        }
    }
});