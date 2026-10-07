import {Router} from 'express';
import {authenticateToken,authorizeRoles} from '../middleware/auth.js';
import {Attempt,TopicCompletion,ReportContact} from '../models/Learning.js';
import User from '../models/User.js';
import {findCourse,findPractical} from '../../shared/courses.js';
import {assessmentQuestions,gradeAssessment} from '../services/questionBank.js';
import {summarizeLearning} from '../services/learningSummary.js';
const router=Router();
router.use(authenticateToken);
function invalid(message,statusCode=400){return Object.assign(new Error(message),{statusCode});}
function selection(body){
 const {courseId,kind,topicId}=body;
 const course=findCourse(courseId);
 if(!course || !['quiz','test'].includes(kind) || (kind==='quiz'&&!course.practicals.some(p=>p.id===topicId)))throw invalid('Choose a valid subject and assessment.');
 return assessmentQuestions(courseId,kind,topicId);
}
router.get('/summary',async(req,res)=>{
 const [attempts,completions,contacts]=await Promise.all([Attempt.find({user:req.user._id}).sort({createdAt:-1}).select('-answers').lean(),TopicCompletion.find({user:req.user._id}).lean(),ReportContact.find({user:req.user._id}).select('name email').lean()]);
 const completed=completions.map(c=>c.topicId);
 res.json({success:true,data:{...summarizeLearning(attempts,completed),attempts,completed,contacts}});
});
router.get('/assessment',async(req,res)=>{
 const questions=selection(req.query).map(({answer,...q})=>q);
 res.json({success:true,data:{questions}});
});
router.post('/attempts',async(req,res)=>{
 const body=req.body||{};
 if(typeof body.requestId!=='string'||!/^[a-zA-Z0-9-]{12,80}$/.test(body.requestId))throw invalid('A valid submission ID is required.');
 const questions=selection(body);
 const grade=gradeAssessment(questions,body.answers);
 let attempt;
 try {attempt=await Attempt.findOneAndUpdate({user:req.user._id,requestId:body.requestId},{$setOnInsert:{courseId:body.courseId,kind:body.kind,topicId:body.kind==='quiz'?body.topicId:null,answers:body.answers,...grade}},{upsert:true,returnDocument:'after',setDefaultsOnInsert:true});}
 catch(error){if(error.code!==11000)throw error;attempt=await Attempt.findOne({user:req.user._id,requestId:body.requestId});}
 if(attempt.courseId!==body.courseId||attempt.kind!==body.kind||attempt.topicId!==(body.kind==='quiz'?body.topicId:null))throw invalid('Submission ID already used for another assessment.');
 res.status(201).json({success:true,data:{attempt,review:questions.map(q=>({...q,selected:attempt.answers[q.id]}))}});
});
router.put('/topics/:id',async(req,res)=>{
 if(!findPractical(req.params.id))throw invalid('Topic not found',404);
 if(typeof req.body?.completed!=='boolean')throw invalid('completed must be true or false');
 if(req.body.completed)await TopicCompletion.updateOne({user:req.user._id,topicId:req.params.id},{$setOnInsert:{topicId:req.params.id}},{upsert:true});
 else await TopicCompletion.deleteOne({user:req.user._id,topicId:req.params.id});
 res.json({success:true});
});
router.post('/contacts',async(req,res)=>{
 const {name,email}=req.body||{};
 const normalizedEmail=typeof email==='string'?email.trim().toLowerCase():'';
 if(typeof name!=='string'||!name.trim()||name.trim().length>80||normalizedEmail.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))throw invalid('Enter a contact name and valid email.');
 const contact=await ReportContact.create({user:req.user._id,name:name.trim(),email:normalizedEmail});
 res.status(201).json({success:true,data:contact});
});
router.delete('/contacts/:id',async(req,res)=>{
 if(!/^[a-f0-9]{24}$/i.test(req.params.id))throw invalid('Enter a valid contact ID.');
 await ReportContact.deleteOne({_id:req.params.id,user:req.user._id});
 res.json({success:true});
});
router.get('/students',authorizeRoles('admin'),async(req,res)=>{
 const [students,attempts,topics]=await Promise.all([User.find({role:'student'}).select('name email').lean(),Attempt.find().select('-answers').lean(),TopicCompletion.find().lean()]);
 res.json({success:true,data:students.map(s=>({...s,...summarizeLearning(attempts.filter(a=>String(a.user)===String(s._id)),topics.filter(t=>String(t.user)===String(s._id)).map(t=>t.topicId))}))});
});
export default router;
