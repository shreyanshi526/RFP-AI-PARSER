import Vendor, { IVendor } from './vendor.model';

class VendorRepository {
  async create(vendorData: any): Promise<IVendor> {
    try {
      const vendor = new Vendor(vendorData);
      return await vendor.save();
    } catch (error: any) {
      console.error('Error creating vendor:', error);
      throw new Error(`Failed to create vendor: ${error.message}`);
    }
  }

  async findById(id: string): Promise<IVendor | null> {
    try {
      return await Vendor.findById(id);
    } catch (error: any) {
      console.error('Error finding vendor by ID:', error);
      throw new Error(`Failed to find vendor: ${error.message}`);
    }
  }

  async findAll(filters: any = {}): Promise<IVendor[]> {
    try {
      return await Vendor.find(filters).sort({ name: 1 });
    } catch (error: any) {
      console.error('Error finding all vendors:', error);
      throw new Error(`Failed to find vendors: ${error.message}`);
    }
  }

  async findByEmail(email: string): Promise<IVendor | null> {
    try {
      return await Vendor.findOne({ email: email.toLowerCase() });
    } catch (error: any) {
      console.error('Error finding vendor by email:', error);
      throw new Error(`Failed to find vendor by email: ${error.message}`);
    }
  }

  async update(id: string, updateData: any): Promise<IVendor | null> {
    try {
      return await Vendor.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error: any) {
      console.error('Error updating vendor:', error);
      throw new Error(`Failed to update vendor: ${error.message}`);
    }
  }

  async delete(id: string): Promise<IVendor | null> {
    try {
      return await Vendor.findByIdAndDelete(id);
    } catch (error: any) {
      console.error('Error deleting vendor:', error);
      throw new Error(`Failed to delete vendor: ${error.message}`);
    }
  }

  async findByIds(ids: string[]): Promise<IVendor[]> {
    try {
      return await Vendor.find({ _id: { $in: ids } });
    } catch (error: any) {
      console.error('Error finding vendors by IDs:', error);
      throw new Error(`Failed to find vendors: ${error.message}`);
    }
  }
}

export default new VendorRepository();

