/************************************************
 * @파일명 : ntabrdDscsnHistbPopup.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 11. 오후 8:07:46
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

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                if ( app.lookup("dsList").getRowCount() == 0 ) util.Control.setEnable(app, false, "btnChoice");
            }
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    console.log("voInitValue : ", voInitValue);
    if(voInitValue){
        console.log("ntabrdDscsnHistbPopup");
        console.log("CNSLTNT_ID : ", voInitValue["CNSLTNT_ID"]);
        console.log("WORK_BGNG_DT : ", voInitValue["WORK_BGNG_DT"]);
        console.log("WORK_END_DT : ", voInitValue["WORK_END_DT"]);
        
        app.lookup("dmSearch").setValue("CNSLTNT_ID", voInitValue["CNSLTNT_ID"]);
        app.lookup("dmSearch").setValue("WORK_BGNG_DT", voInitValue["WORK_BGNG_DT"]);
        app.lookup("dmSearch").setValue("WORK_END_DT", voInitValue["WORK_END_DT"]);
        
        util.Control.redraw(app, "grpSearch");

        doList();
        
    }
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var voRowData = grdList.getSelectedRow().getRowData();
    console.log(voRowData);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(voRowData);
//    dmReturn.setValue("BBSCTT_ESNTAL_NO", voRowData["BBSCTT_ESNTAL_NO"]);
    
    app.getHost().returnValue = dmReturn;
    app.close();
}

/*
 * "선택" 버튼(btnChoice)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnChoiceClick(e){
    var btnChoice = e.control;
    
    var objGrd = app.lookup("grdList");
    var rowCnt = objGrd.getRowCount();
    if (rowCnt == 0 || objGrd.getSelectedRow() == null) {
        util.Msg.alert(app, "선택된 게시판상담내역이 없습니다.");
        return false;
    }
    
    var voRowData = objGrd.getSelectedRow().getRowData();
    console.log(voRowData);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(voRowData);
    
    app.getHost().returnValue = dmReturn;
    app.close();
}
