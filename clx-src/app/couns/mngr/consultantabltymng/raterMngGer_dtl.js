/************************************************
 * @파일명 : raterMngGer_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 3. 17. 오후 3:21:24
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
    util.Submit.send(app, "subEvlMfcmmApraiMngBassInfo", function(pbSuccess){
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
    
    console.log("voInitValue 000 ::::: " + voInitValue["EVFO_MNG_SN"]);
    
    if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subEvlMfcmmApraiMngBassInfo", function(pbSuccess){
            if(pbSuccess){
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grpData");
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
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}

/*
 * "Button" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 평가지추가
 */
function onBtn1Click(e){    
    
    var btn1 = e.control;
    
    var initValue = {
        mode:"I"
       , RLVT_YR          : app.lookup("dmEvlMfcmmApraiMngBassInfo").getValue("RLVT_YR")
       , EVL_GROUP_SE_CD  : app.lookup("dmEvlMfcmmApraiMngBassInfo").getValue("EVL_TME_SE_CD")
       , EVL_TME_SE_CD    : app.lookup("dmEvlMfcmmApraiMngBassInfo").getValue("EVL_GROUP_SE_CD")  
       , EVFO_MNG_SN      : app.lookup("dmEvlMfcmmApraiMngBassInfo").getValue("EVFO_MNG_SN")
       , mod              : "GerIns"      
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/raterMng_reg", "평가자 추가", 500, 180, function(){  
        doList("save");         
    },initValue);
}

/*
 * "수정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtn2Click(e){
    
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
       , EVFO_MNG_SN          : app.lookup("dsEvlMfcmmApraiMngBassInfoList").getValue(oRow, "EVFO_MNG_SN")
       , APRAI_MNG_DTL_SN     : app.lookup("dsEvlMfcmmApraiMngBassInfoList").getValue(oRow, "APRAI_MNG_DTL_SN") 
       , mod                  : "GerUpd"         
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/raterMng_upd", "평가자 수정", 500, 180, function(){  
        doList("save");         
    },initValue);
    
//    var btn2 = e.control;
//    
//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/raterMng_upd", "평가자 수정", 500, 180, function(){}, {mod:"GerUpd"});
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
    
    console.log("삭제::::::::::::::::" + app.lookup("dsEvlMfcmmApraiMngBassInfoList").getValue(oRow, "APRAI_MNG_DTL_SN"));
    
    var dmDelete = app.lookup("dmDelete");    
        dmDelete.setValue("EVFO_MNG_SN", app.lookup("dsEvlMfcmmApraiMngBassInfoList").getValue(oRow, "EVFO_MNG_SN")); 
        dmDelete.setValue("APRAI_MNG_DTL_SN", app.lookup("dsEvlMfcmmApraiMngBassInfoList").getValue(oRow, "APRAI_MNG_DTL_SN"));   
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
        util.DataSet.deleteRow(app, "dsEvlMfcmmApraiMngBassInfoList", oRow);
        
        // 삭제 서브미션 호출
        util.Submit.send(app, "subMngrApraiDelete", function(pbSuccess){
            if(pbSuccess){
                doList("save");
            }
        });
        
    });
    
}
