class Product {
    constructor(name, category, price, image) {
        this.name = name;
        this.category = category;
        this.price = price;
        this.image = image;
    }

    createProduct() {
        // Logic to create a new product instance
    }

    updateProduct(updatedDetails) {
        // Logic to update product details
        Object.assign(this, updatedDetails);
    }
}

module.exports = Product;