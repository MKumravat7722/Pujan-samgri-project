class CreateProducts < ActiveRecord::Migration[8.0]
  def change
    create_table :products do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.text :description
      t.decimal :price, precision: 10, scale: 2, null: false
      t.decimal :compare_at_price, precision: 10, scale: 2
      t.string :sku
      t.integer :inventory_quantity, default: 0, null: false
      t.string :status, default: "active", null: false
      t.boolean :featured, default: false, null: false
      t.boolean :best_selling, default: false, null: false
      t.boolean :new_arrival, default: false, null: false
      t.decimal :average_rating, precision: 3, scale: 2, default: 0.0, null: false
      t.integer :reviews_count, default: 0, null: false
      t.references :category, null: false, foreign_key: true

      t.timestamps
    end
    add_index :products, :slug, unique: true
    add_index :products, :sku, unique: true
  end
end
