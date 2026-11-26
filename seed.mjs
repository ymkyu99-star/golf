export const initial = {
  members: ['양주영','윤명규','최병서','조성민','김태훈','이아람','김구호','윤해인','김정수'].map((name,i)=>({id:'p'+(i+1),name})),
  rounds: [1,2,3,4,5,6].map((number,i)=>({id:'r'+number,number,date:'',course:'',scores:Object.fromEntries([
    [75,73,70,76,82,78],[85,78,73,75,83,85],[76,91,83,80,91,92],[84,90,89,90,80,74],[96,96,82,null,97,78],[105,95,84,97,null,null],[106,103,null,null,103,98],[99,121,90,114,115,93],[108,122,94,111,108,104]
  ].map((scores,p)=>['p'+(p+1),scores[i]]))})),
};
