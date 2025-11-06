class Category {
    constructor(name) {
        this.name = name;
    }

    // Method to get the category name
    getName() {
        return this.name;
    }

    // Method to set a new category name
    setName(newName) {
        this.name = newName;
    }
}

export default Category;