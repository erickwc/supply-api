import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    const customer = this.customerRepository.create(createCustomerDto);
    return await this.customerRepository.save(customer);
  }

  async findAll(): Promise<Customer[]> {
    return await this.customerRepository.find();
  }

  async findOne(id: number): Promise<Customer> {
    const customer = await this.customerRepository.findOne({
      where: { id, isActive: true },
    });

    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }

    return customer;
  }

  async update(id: number, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.findOne(id);
    Object.assign(customer, updateCustomerDto);
    return await this.customerRepository.save(customer);
  }

 async remove(id: number): Promise<{ message: string }> {
    const customer = await this.findOne(id);

    if (!customer.isActive) {
      throw new NotFoundException(`Customer with id ${id} is already inactive`);
    }

    customer.isActive = false;
    await this.customerRepository.save(customer);

    return { message: `User with id ${id} has been deactivated` };
  }

  async reactivate(id: number): Promise<{ message: string }> {
  const customer = await this.customerRepository.findOne({ where: { id } });

  if (!customer) {
    throw new NotFoundException(`Customer with id ${id} not found`);
  }

  if (customer.isActive) {
    throw new NotFoundException(`Customer with id ${id} is already active`);
  }

  customer.isActive = true;
  await this.customerRepository.save(customer);

  return { message: `Customer with id ${id} has been reactivated` };
}


  
}

