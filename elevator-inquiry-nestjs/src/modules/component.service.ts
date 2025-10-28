import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Component } from '../entities/component.entity';

@Injectable()
export class ComponentService {
  constructor(
    @InjectRepository(Component)
    private componentRepository: Repository<Component>,
  ) {}

  async findAll(): Promise<Component[]> {
    return this.componentRepository.find({
      order: { priority: 'ASC', name: 'ASC' }
    });
  }

  async findById(id: number): Promise<Component | null> {
    return this.componentRepository.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<Component | null> {
    return this.componentRepository.findOne({ where: { name } });
  }

  async create(componentData: Partial<Component>): Promise<Component> {
    const component = this.componentRepository.create(componentData);
    return this.componentRepository.save(component);
  }

  async update(id: number, componentData: Partial<Component>): Promise<Component | null> {
    await this.componentRepository.update(id, componentData);
    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    await this.componentRepository.delete(id);
  }

  async findBySourceType(sourceType: string): Promise<Component[]> {
    return this.componentRepository.find({
      where: { sourceType, isActive: true },
      order: { priority: 'ASC' }
    });
  }

  async findByUsageType(usageType: string): Promise<Component[]> {
    return this.componentRepository.find({
      where: { usageType, isActive: true },
      order: { priority: 'ASC' }
    });
  }

  async findDisplayComponents(): Promise<Component[]> {
    return this.componentRepository
      .createQueryBuilder('component')
      .where('component.isActive = :isActive', { isActive: true })
      .andWhere('(component.usageType = :display OR component.usageType = :both)', {
        display: 'display',
        both: 'both'
      })
      .orderBy('component.displaySection', 'ASC')
      .addOrderBy('component.priority', 'ASC')
      .getMany();
  }

  async findFormulaComponents(): Promise<Component[]> {
    return this.componentRepository
      .createQueryBuilder('component')
      .where('component.isActive = :isActive', { isActive: true })
      .andWhere('(component.usageType = :formula OR component.usageType = :both)', {
        formula: 'formula',
        both: 'both'
      })
      .orderBy('component.priority', 'ASC')
      .getMany();
  }
}

