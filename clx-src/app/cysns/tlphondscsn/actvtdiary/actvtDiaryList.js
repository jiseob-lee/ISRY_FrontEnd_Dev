/************************************************
 * @파일명 : jindan001.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2021. 12. 6. 오전 10:15:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - [2022. 06. 28.] Cha.Yoon.Hee 디자인 수정
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
}



/*
 * "통계에 나오지 않는 사례 상세보기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    util.Dialog.open(app, "app/cysns/temp/jindan/jindan002", "통계에 나오지 않는 사례 상세보기", 960, 740, function(){
        
    });
}


/*
 * "등록" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    
    var initValue = {
        type : "CREATE"
    };
    
    util.Dialog.open(app, "app/cysns/tlphondscsn/actvtdiary/actvtDiaryManage", "청소년동반자활동일지 등록", 960, 740, function(){
        
    }, initValue);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var btn1 = e.control;
           
    var rowData = app.lookup("grdList").getSelectedRow().getRowData();
    
    var initValue = {
        type : "READ",
        data : rowData
    };
    
    util.Dialog.open(app, "app/cysns/tlphondscsn/actvtdiary/actvtDiaryManage", "청소년동반자활동일지 상세내용", 960, 740, function(){
    }, initValue);
    
}
