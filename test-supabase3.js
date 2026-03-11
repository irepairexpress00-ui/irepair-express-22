import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function test() {
  const { data, error } = await supabase.from('repairs').insert([{
    id: "test-repair",
    customer_id: null,
    device_type: "Test",
    device_model: "Test",
    serial_number: "Test",
    technician_id: null,
    problem: "Test",
    status: "Pending",
    estimated_cost: 0,
    final_cost: 0,
    delivery_date: "",
    notes: ""
  }]);
  console.log("Error:", error);
}

test();
