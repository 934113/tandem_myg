class Order {
    constructor(product, quantity, customerDetails) {
        this.product = product;
        this.quantity = quantity;
        this.customerDetails = customerDetails;
        this.orderDate = new Date();
    }

    calculateTotalPrice() {
        return this.product.price * this.quantity;
    }

    processOrder() {
        // Logic to process the order (e.g., save to database, send confirmation)
        console.log(`Order processed for ${this.quantity} of ${this.product.name}.`);
    }

    getOrderDetails() {
        return {
            product: this.product.name,
            quantity: this.quantity,
            totalPrice: this.calculateTotalPrice(),
            customer: this.customerDetails,
            orderDate: this.orderDate,
        };
    }
}

export default Order;