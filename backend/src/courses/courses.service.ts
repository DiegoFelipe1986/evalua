import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Model } from 'mongoose';
import type { Cache } from 'cache-manager';
import { Course, CourseDocument } from '../entities/course.entity';
import { Student, StudentDocument } from '../entities/student.entity';
import { CreateCourseDto } from '../dto/create-course.dto';
import { UpdateCourseDto } from '../dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<Course> {
    // Verificar si ya existe un curso con el mismo código
    const existingCourse = await this.courseModel.findOne({
      code: createCourseDto.code
    });

    if (existingCourse) {
      throw new BadRequestException('Ya existe un curso con este código');
    }

    const course = new this.courseModel(createCourseDto);
    const savedCourse = await course.save();
    
    // Invalidar caché de cursos
    await this.cacheManager.del('courses:*');
    
    return savedCourse;
  }

  async findAll(page: number = 1, limit: number = 10, search?: string): Promise<{
    courses: Course[];
    total: number;
    page: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  }> {
    const skip = (page - 1) * limit;
    
    // Construir filtro de búsqueda
    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Obtener cursos con paginación
    const courses = await this.courseModel
      .find(filter)
      .populate('students')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Obtener total de cursos
    const total = await this.courseModel.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    return {
      courses,
      total,
      page,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1
    };
  }

  async findOne(id: string): Promise<Course> {
    const cacheKey = `course:${id}`;
    
    // Intentar obtener del caché primero
    const cachedCourse = await this.cacheManager.get<Course>(cacheKey);
    if (cachedCourse) {
      return cachedCourse;
    }

    const course = await this.courseModel.findById(id).populate('students');

    if (!course) {
      throw new NotFoundException(`Curso con ID ${id} no encontrado`);
    }

    // Guardar en caché por 5 minutos
    await this.cacheManager.set(cacheKey, course, 300000);
    
    return course;
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<Course> {
    const course = await this.findOne(id);

    // Si se está actualizando el código, verificar que no exista otro curso con el mismo código
    if (updateCourseDto.code && updateCourseDto.code !== course.code) {
      const existingCourse = await this.courseModel.findOne({
        code: updateCourseDto.code
      });

      if (existingCourse) {
        throw new BadRequestException('Ya existe un curso con este código');
      }
    }

    // Si se está reduciendo el número máximo de estudiantes, verificar que no sea menor al número actual
    if (updateCourseDto.maxStudents && updateCourseDto.maxStudents < course.students.length) {
      throw new BadRequestException(
        `No se puede reducir el número máximo de estudiantes a ${updateCourseDto.maxStudents}. ` +
        `El curso actualmente tiene ${course.students.length} estudiantes.`
      );
    }

    const updatedCourse = await this.courseModel.findByIdAndUpdate(
      id,
      updateCourseDto,
      { new: true }
    ).populate('students');
    
    if (!updatedCourse) {
      throw new NotFoundException(`Curso con ID ${id} no encontrado`);
    }

    // Invalidar caché del curso específico y lista de cursos
    await this.cacheManager.del(`course:${id}`);
    await this.cacheManager.del('courses:*');

    return updatedCourse;
  }

  async remove(id: string): Promise<void> {
    const course = await this.findOne(id);
    
    // Eliminar todos los estudiantes del curso
    await this.studentModel.deleteMany({ course: id });
    
    await this.courseModel.findByIdAndDelete(id);
    
    // Invalidar caché del curso específico y lista de cursos
    await this.cacheManager.del(`course:${id}`);
    await this.cacheManager.del('courses:*');
  }

  async getDiversityStats(id: string) {
    const cacheKey = `diversity:${id}`;
    
    // Intentar obtener del caché primero
    const cachedStats = await this.cacheManager.get(cacheKey);
    if (cachedStats) {
      return cachedStats;
    }

    const course = await this.findOne(id);
    const stats = course.getDiversityStats(course.students as any);
    
    // Guardar en caché por 10 minutos (las estadísticas cambian menos frecuentemente)
    await this.cacheManager.set(cacheKey, stats, 600000);
    
    return stats;
  }

  async addStudentToCourse(courseId: string, studentId: string): Promise<Course> {
    const course = await this.findOne(courseId);
    
    // Verificar si el curso ya está lleno
    if (course.students.length >= course.maxStudents) {
      throw new BadRequestException(
        `El curso está lleno. Máximo ${course.maxStudents} estudiantes.`
      );
    }

    // Verificar si el estudiante ya está en el curso
    const isAlreadyEnrolled = course.students.some(student => 
      student.toString() === studentId
    );

    if (isAlreadyEnrolled) {
      throw new BadRequestException('El estudiante ya está inscrito en este curso');
    }

    // Agregar el estudiante al curso
    const updatedCourse = await this.courseModel.findByIdAndUpdate(
      courseId,
      { $push: { students: studentId } },
      { new: true }
    ).populate('students');
    
    if (!updatedCourse) {
      throw new NotFoundException(`Curso con ID ${courseId} no encontrado`);
    }
    
    return updatedCourse;
  }

  async removeStudentFromCourse(courseId: string, studentId: string): Promise<Course> {
    const course = await this.findOne(courseId);
    
    // Remover el estudiante del curso
    const updatedCourse = await this.courseModel.findByIdAndUpdate(
      courseId,
      { $pull: { students: studentId } },
      { new: true }
    ).populate('students');
    
    if (!updatedCourse) {
      throw new NotFoundException(`Curso con ID ${courseId} no encontrado`);
    }
    
    return updatedCourse;
  }
}