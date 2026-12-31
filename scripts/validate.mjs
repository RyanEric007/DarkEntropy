import Ajv from 'ajv';
import { data } from './data.mjs';

const text = {type:'string', pattern:'\\S'};
const url = {type:'string',pattern:'^https://[^\\s]+$'};
const array = (items,minItems=1) => ({type:'array',items,minItems,uniqueItems:true});
const object = properties => ({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const groups = {type:'object',minProperties:1,propertyNames:text,additionalProperties:array(text)};
const schema = object({
  site:object({brand:text,url,title:text,description:text,release:{type:'integer',minimum:1}}),
  profile:object({name:text,location:text,headline:text,email:{type:'string',pattern:'^[^@\\s]+@[^@\\s]+[.][^@\\s]+$'},
    github:url,linkedin:url,about:array(text),training:array(text),resumeSummary:text,competencies:array(text),additionalProject:text}),
  experience:array(object({company:text,role:text,dates:text,summary:text})),
  education:object({degrees:array(object({title:text,dates:text,school:text,notes:array(text)}),2),curriculum:groups}),
  projects:array(object({id:{type:'string',pattern:'^[a-z][a-z0-9-]*$'},title:text,summary:text,
    question:text,tools:array(text),paragraphs:array(text),links:array(object({label:text,url:{type:'string',pattern:'^(https://|[a-z0-9-]+[.]html)'}}),0)})),
  skills:groups,certifications:groups
});
const ajv = new Ajv({allErrors:true});
if (!ajv.validate(schema,data)) throw Error(ajv.errorsText(ajv.errors));
if (new Set(data.projects.map(p=>p.id)).size !== data.projects.length) throw Error('Duplicate project ID');
console.log('Seven data files validated');
