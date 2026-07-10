class CreateOrders < ActiveRecord::Migration[8.0]
  def change
    create_table :orders do |t|
      t.references :user, null: false, foreign_key: true
      t.string :order_number, null: false
      t.string :status, default: "pending", null: false
      t.decimal :total_amount, precision: 10, scale: 2, null: false
      t.decimal :discount_amount, precision: 10, scale: 2, default: 0.0, null: false
      t.decimal :shipping_fee, precision: 10, scale: 2, default: 0.0, null: false
      t.integer :shipping_address_id, null: false
      t.integer :billing_address_id
      t.string :payment_method, default: "cod", null: false
      t.string :payment_status, default: "pending", null: false
      t.references :coupon, null: true, foreign_key: true

      t.timestamps
    end
    add_index :orders, :order_number, unique: true
    add_index :orders, :shipping_address_id
    add_index :orders, :billing_address_id
  end
end
