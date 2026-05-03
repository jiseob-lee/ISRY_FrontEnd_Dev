/************************************************
 * @파일명 : EduHrChartDtlAllInsertPopup.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 7. 22. 오후 1:20:12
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
    
    util.DataSet.clear(app, "dsInstrList");

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            util.Control.redraw(app, "grpData");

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
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    //if (!util.validate(app, "grpSearch")) return false;

    doList();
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
        
        var objDsMap = app.lookup("dmSearch");
        objDsMap.setValue("INST_NO", voInitValue.instNo);
        app.lookup("opt2").value = voInitValue.instNm;

//        util.Submit.send(app, "subList", function(pbSuccess){
//            if(pbSuccess){

//            }
//              
//        });
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */       
        doList(); 
        util.Control.redraw(app, "grp7");
    }
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    
    var voDsList = app.lookup("dsInstrList");
    var vnSeltRowIdx = util.Grid.getIndex(app, "grd1");
    
    for(var i=0; i < voDsList.getRowCount(); i++){
        if(i == vnSeltRowIdx) {
            continue;
        }
        voDsList.setValue(i, "PCHPRS_YN", "");
    }
    
    
}


/*
 * "검색" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
//     var initValue = {
//         initValue   : "initValue"
//    }
//    
////            var ipb1 = app.lookup("ipb1");
////            ipb1.value = JSON.stringify(returnValue.getRowDataRanged());
//    
//    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "종사자 복수 검색 팝업", 940, 760, function(e) {
//        
//        app.setHostProperty("returnValue", "FLNM_ENCPT");
//        
//        var dialog = e.control;
//        
//        if (dialog.returnValue != null) {
//            
//            //var tmpArr = dialog.returnValue.split("|");
//            /** @type cpr.data.DataSet */
//            var returnValue = dialog.returnValue;
//            
//            console.log("선택데이터 건수 : " + returnValue.getRowCount());
//            
//            var objDs = app.lookup("dsInstrList");
//            
//            for(var i=0; i < returnValue.getRowCount(); i++) {
//             console.log("강사아이디 : " + returnValue.getValue(i, "USER_ID"));
//             console.log("강사명 : " + returnValue.getValue(i, "FLNM"));
//                var nIdx = objDs.insertRow(0);              
//                
//                objDs.setValue(nIdx.getIndex(), "INSTR_ENFSN_NO", returnValue.getValue(i, "USER_ID"));
//                objDs.setValue(nIdx.getIndex(), "FLNM_ENCPT"    , returnValue.getValue(i, "FLNM"));
//            }
//            console.log("강사수 : " + returnValue.getRowCount());
//            
//            app.lookup("grp7").redraw();
//        }
//    },initValue);
   search();  
}



/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}