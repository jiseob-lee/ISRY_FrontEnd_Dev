/************************************************
 * @파일명 : csems_sc_cli_20.js
 * @프로그램명 :  
 * @작성자 : Bae.Hong.Seob
 * @작성일자: 2022. 2. 25. 오후 4:47:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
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
 * "대상자 등록" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e){

    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
    util.Dialog.open(app, "app/csems/clientPages/registStudent", "입소대상자 상세", 940, 760, function(){
//    util.Dialog.open(app, "app/csems/clientPages/registStudent", "입소대상자 상세", 1400, 860, function(){
    });


//    var btnAdd = e.control;
//    util.openMainMenu(app, "app/csems/client/csems_sc_cli_22", "입소대상자 상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type": "CREATE"
//            });
//        })        
//    });
    
}

/*
 * 버튼(btnDetail4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDetail4Click3(e){
    var btnDetail4 = e.control;
    
    util.Dialog.open(app, "app/csems/survey/surveyAfterProtector", "추후설문지(보호자 작성)", 940, 760, function(){
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var btnDetail = e.control;

    util.Dialog.open(app, "app/csems/clientPages/noticeDetail", "공지사항 상세", 940, 760, function(){
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd2RowDblclick(e){
    util.Dialog.open(app, "app/csems/clientPages/manageStudent", "입소대상자 관리", 940, 760, function(){
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd3RowDblclick(e){
    
    var btnDetail3 = e.control;
    
    util.Dialog.open(app, "app/csems/survey/surveyAfterStudent", "추후설문지(청소년 작성)", 940, 760, function(){
    });
    
}
