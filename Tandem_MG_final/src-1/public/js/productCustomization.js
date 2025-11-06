// This file contains JavaScript for handling product customization interactions on the frontend.

document.addEventListener('DOMContentLoaded', function() {
    const productForm = document.getElementById('productForm');
    const categorySelect = document.getElementById('categorySelect');
    const imageUpload = document.getElementById('imageUpload');
    const priceDisplay = document.getElementById('priceDisplay');
    const extrasContainer = document.getElementById('extrasContainer');

    // Base prices for products
    const basePrices = {
        arrangements: 200,
        miniPhotos: 50,
        photoFrames: 180,
        customMugs: 100,
        invitations: 100,
        seasonalGifts: 200
    };

    // Update price based on selected options
    function updatePrice() {
        let selectedCategory = categorySelect.value;
        let price = basePrices[selectedCategory] || 0;

        // Calculate price based on selected extras
        const selectedExtras = Array.from(extrasContainer.querySelectorAll('input:checked'));
        selectedExtras.forEach(extra => {
            price += parseInt(extra.dataset.price);
        });

        priceDisplay.textContent = `Precio: ${price} pesos`;
    }

    // Event listeners
    categorySelect.addEventListener('change', updatePrice);
    extrasContainer.addEventListener('change', updatePrice);

    // Handle image upload
    imageUpload.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const imgPreview = document.getElementById('imagePreview');
                imgPreview.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
});