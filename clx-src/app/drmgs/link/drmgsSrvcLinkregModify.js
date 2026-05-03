/************************************************
 * @파일명 : drmgs_policelinkreg_doc.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 5. 23. 오전 11:24:30
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-21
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
//    util.Submit.send(app, "subList", function(pbSuccess){
//        if(pbSuccess) {
//            if(psStatus == "save"){
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            }else{
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }
//    });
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

//    var voInitValue = app.getHostProperty("initValue");
//    
//    if(voInitValue){
//        
//        /*
//         * TODO 전달받은 initValue를 처리합니다.
//         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
//         */        
//        util.Control.redraw(app, paCtlId);
//    }
    // 화면 구성시 필요한 데이터 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess) {
//        if (pbSuccess) {
//            var dsAddrArea = app.lookup("dsAddrArea");
//            var comboBox_1 = app.lookup("cmb3");
//            //var dsAddrArea = app.lookup("dsAddrArea");
//            var arr = dsAddrArea.getRowDataRanged();
//            //console.log(arr);
//            for (var i=0; i < arr.length; i++) {
//                //console.log(arr[i]["CTPV_SGG_CD"]);
//                comboBox_1.addItem(new cpr.controls.Item(
//                    (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" ? " - " : "") + arr[i]["SGG_NM"]).trim(), arr[i]["SGG_CD"]
//                ));
//            }
//            
//            
//        }
//            
//    });

}

/*
 * "목록" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    app.close();
}

/*
 * "시군구" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/SiGunGu", "시군구 팝업", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            var tmpArr = dialog.returnValue.split("|");
            //11140|11|서울특별시|중구|Seoul|Jung-gu
            
            var txa2 = app.lookup("txa2");
            txa2.value = tmpArr[0];
            
            var txa3 = app.lookup("txa3");
            txa3.value = tmpArr[2] + ' ' + tmpArr[3];
        }
    }, {"orgCode" : ""});
}
