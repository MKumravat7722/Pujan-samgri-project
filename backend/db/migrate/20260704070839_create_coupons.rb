class CreateCoupons < ActiveRecord::Migration[8.0]
  def change
    create_table :coupons do |t|
      t.string :code, null: false
      t.string :discount_type, default: "percentage", null: false
      t.decimal :discount_value, precision: 10, scale: 2, null: false
      t.boolean :active, default: true, null: false
      t.datetime :start_date
      t.datetime :end_date
      t.integer :usage_limit
      t.integer :usage_count, default: 0, null: false

      t.timestamps
    end
    add_index :coupons, :code, unique: true
  end
end
