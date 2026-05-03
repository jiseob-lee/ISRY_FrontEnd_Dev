/************************************************
 * @파일명 : cysns033.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 11. 30. 오후 1:10:15
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();



/*
 * "반복등록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn3 = e.control;
    
    util.Dialog.open(app, "app/exam/demo/pDemo1-2-2", "친한자스마트폰부모교육 및 연수 보고서 등록", 940, 760, function(){
    });
    
}


/*
 * "닫기" 버튼(btnClose3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClose3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose3 = e.control;
    
    app.close();
}


/*
 * "등록" 버튼(btnClose2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClose2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose2 = e.control;
    
    util.Dialog.open(app, "app/exam/demo/pDemo1-2-2", "친한자스마트폰부모교육 및 연수 보고서 등록", 940, 760, function(){
    });
}
