/************************************************
 * @파일명 : youthLifeRecodeSprtPopup.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 7. 19. 오후 3:40:32
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 7. 19. lee.taeho
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sType           = null;
var caseMngNo       = null;   // 사례관리번호
var caseMngOrdno    = null;   // 사례관리차수
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    app.lookup("dmSearch").setValue("CASE_MNG_NO", caseMngNo);
    app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", caseMngOrdno);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess){
        
        //조회되었습니다.
        util.Msg.notify(app, "INF-M001");
        
        console.log("grd1 지원서비스111::::: " + app.lookup("grd1").getRowCount());
        
        util.Control.redraw(app, 'grd1'); 
        
//        if(pbSuccess) {
//            if(psStatus == "save"){
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            }else{
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }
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
    
    if(voInitValue){
        
        console.log("voInitValue 지원서비스111::::: " + voInitValue.caseMngNo);
        console.log("voInitValue 지원서비스222::::: " + voInitValue.caseMngOrdno);
        
        caseMngNo    = voInitValue.caseMngNo;
        caseMngOrdno = voInitValue.caseMngOrdno;
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        doList();
        
    }
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn2Click(e){
    
    var btn2 = e.control;
    app.close();
    
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 선택버튼
 */
function onBtn1Click(e){
    
    var btn1 = e.control;
    
    util.DataMap.clear(app, "dmSprtSrvc");
    var voDsMap = app.lookup("dmSprtSrvc");
    var voDsMapList = app.lookup("dsResultList");

    var vaChkRowIdx = app.lookup("grd1").getCheckRowIndices(); 
    if(vaChkRowIdx.length == 0) return false;
    
    for(var i=0;i<vaChkRowIdx.length;i++){
        voDsMapList.addRowData(app.lookup("dsList").getRowData(vaChkRowIdx[i]));
    }  
    
//    for(var i=0; i<vaChkRowIdx.length; i++) {
//        
//        voDsMapList.setValue(i, "CASE_MNG_NO", app.lookup("dsList").getValue(vaChkRowIdx[i], "CASE_MNG_NO"));
//        voDsMapList.setValue(i, "CASE_MNG_ODRNO", app.lookup("dsList").getValue(vaChkRowIdx[i], "CASE_MNG_ODRNO"));
//        voDsMapList.setValue(i, "BIZ_BGNG_YMD", app.lookup("dsList").getValue(vaChkRowIdx[i], "SRVC_PVSN_BGNG_YMD"));
//        voDsMapList.setValue(i, "BIZ_END_YMD", app.lookup("dsList").getValue(vaChkRowIdx[i], "SRVC_PVSN_END_YMD"));
//        voDsMapList.setValue(i, "SRVC_EXCN_BIZ_NO", app.lookup("dsList").getValue(vaChkRowIdx[i], "SRVC_EXCN_BIZ_NO"));
//        voDsMapList.setValue(i, "SRVC_EXCN_BIZ_NM", app.lookup("dsList").getValue(vaChkRowIdx[i], "SRVC_EXCN_BIZ_NM"));
//        voDsMapList.setValue(i, "ATEND_DAYCNT", app.lookup("dsList").getValue(vaChkRowIdx[i], "ATEND_DAYCNT")); // 출석일수
//
//    }
    
    app.close( 
        voDsMapList           
    );
    
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 RowCheckbox가 체크 되었을 때 발생하는 이벤트. (columnType=checkbox)
 */
function onGrd1RowCheck(e){
    var grd1 = e.control;
    
    e.preventDefault();
    
//    grd1.clearAllCheck();
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsList");
    
    console.log("vnRowIdx111::::: " + vnRowIdx);
    
    grd1.setCheckRowIndex(vnRowIdx, true);
    
    console.log("vnRowIdx222::::: " + vnRowIdx);
    
    oDsList.setValue(vnRowIdx, "CBX2", "1");
        
}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
function onGrd1RowUncheck(e){
    var grd1 = e.control;
    
    var vnRowIdx = e.rowIndex;
    var oDsList = app.lookup("dsList");
    
    oDsList.setValue(vnRowIdx, "CBX2", "0");    
}
