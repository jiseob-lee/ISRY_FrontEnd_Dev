/************************************************
 * @파일명 : raterMng_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 14. 오후 2:19:23
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
    util.Submit.send(app, "subMngrApraiMngList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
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
    
    console.log("voInitValue 111 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subMngrApraiMngList", function(pbSuccess){
            if(pbSuccess){
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grp1");
                util.Control.redraw(app, "grp3");
            }
        });
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
//        util.Control.redraw(app, paCtlId);
    }
}



/*
 * "Button" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 평가자 추가버튼
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    console.log("EVFO_MNG_SN 111 ::::: " + app.lookup("dmMngrApraiMngBassInfo").getValue("EVFO_MNG_SN"));
    
    var initValue = {
        mode:"I"
       , EVFO_MNG_SN          : app.lookup("dmMngrApraiMngBassInfo").getValue("EVFO_MNG_SN")       
    }
        
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/raterMng_reg", "평가자 추가", 400, 300, function(){
    doList("save");    
    }, initValue);
}


/*
 * "수정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"U"
       , EVFO_MNG_SN          : app.lookup("dsMngrApraiMngList").getValue(oRow, "EVFO_MNG_SN")
       , APRAI_MNG_DTL_SN     : app.lookup("dsMngrApraiMngList").getValue(oRow, "APRAI_MNG_DTL_SN")       
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/raterMng_upd", "평가자 수정", 400, 300, function(){
        doList("save");            
    }, initValue);
}

/*
 * "닫기" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn11Click(e){
    var btn11 = e.control;
    
    app.close();
}

/*
 * "삭제" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();
    
    console.log("삭제::::::::::::::::" + app.lookup("dsMngrApraiMngList").getValue(oRow, "APRAI_MNG_DTL_SN"));
    
    var dmDelete = app.lookup("dmDelete");    
        dmDelete.setValue("EVFO_MNG_SN", app.lookup("dsMngrApraiMngList").getValue(oRow, "EVFO_MNG_SN")); 
        dmDelete.setValue("APRAI_MNG_DTL_SN", app.lookup("dsMngrApraiMngList").getValue(oRow, "APRAI_MNG_DTL_SN"));   
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
        util.DataSet.deleteRow(app, "dsMngrApraiMngList", oRow);
        
        // 삭제 서브미션 호출
        util.Submit.send(app, "subMngrApraiDelete", function(pbSuccess){
            if(pbSuccess){
                doList("save");
            }
        });
        
    });
    
}

