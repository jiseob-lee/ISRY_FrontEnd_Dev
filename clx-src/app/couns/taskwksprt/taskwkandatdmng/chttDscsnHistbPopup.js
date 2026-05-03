/************************************************
 * @파일명 : chttDscsnHistbPopup.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 11. 오후 8:07:10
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

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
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
        console.log("chttDscsnHistbPopup");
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
 * "미리보기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
    var param = {
        selectedRowData : voRowData
    }
    
    util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/histbExmplPopup", "채팅내역", 500, 600, function(){
        
    }, param);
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
function onGrd1RowDblclick(e){
    var grdList = e.control;
    
    var voRowData = grdList.getSelectedRow().getRowData();
    console.log(voRowData);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.setValue("CHRO_NO", voRowData["CHRO_NO"]);
    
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
        util.Msg.alert(app, "선택된 채팅상담내역이 없습니다.");
        return false;
    }
    
    var voRowData = objGrd.getSelectedRow().getRowData();
    console.log(voRowData);
    
    var dmReturn = app.lookup("dmReturn");
    dmReturn.build(voRowData);
    
    app.getHost().returnValue = dmReturn;
    app.close();
}
