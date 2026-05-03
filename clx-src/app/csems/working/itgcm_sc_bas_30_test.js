/************************************************
 * @파일명 : itgcm_sc_bas_30.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 3. 24. 오전 9:44:22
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
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        
        if (pbSuccess) {
            
            // 조회 버튼 클릭                       
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
    app.lookup("cmbRecLv2").enabled = false;
    app.lookup("cmbRecLv3").enabled = false;
    app.lookup("cmbSvcLv3").enabled = false;
    app.lookup("cmbSvcLv4").enabled = false;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var vsCmbVal  = app.lookup("cmbSvcLv1").value;
    var vcCmbSub  = app.lookup("cmbSvcLv2");
    var vsDataSet = app.lookup("dsServiceLv2");
    var cmbFilter = vsDataSet.setFilter("lv1Value =="+"'"+vsCmbVal+"'");
    vcCmbSub.selectItem(0);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var vsCmbVal  = app.lookup("cmbSvcLv2").value;
    var vcCmbSub  = app.lookup("cmbSvcLv3");
    var vsDataSet = app.lookup("dsServiceLv3");
    var cmbFilter = vsDataSet.setFilter("lv2Value =="+"'"+vsCmbVal+"'");
    
    if(vsCmbVal.value == "02"){
        app.lookup("cmbSvcLv3").enabled = false;
        app.lookup("cmbSvcLv4").enabled = false;
    } else {
        app.lookup("cmbSvcLv3").enabled = true;
        app.lookup("cmbSvcLv4").enabled = true;
        vcCmbSub.selectItem(0);
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e){
   /** 
     * @type cpr.controls.ComboBox
     */
    var vsCmbVal  = app.lookup("cmbSvcLv3").value;
    var vcCmbSub  = app.lookup("cmbSvcLv4");
    var vsDataSet = app.lookup("dsServiceLv4");
    var cmbFilter = vsDataSet.setFilter("lv3Value =="+"'"+vsCmbVal+"'");
    vcCmbSub.selectItem(0);
    
} 

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRecLv1SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var vsCmbVal  = app.lookup("cmbRecLv1").value;
    var vcCmbSub  = app.lookup("cmbRecLv2");
    var vsDataSet = app.lookup("dsReceiptLv2");
    var cmbFilter = vsDataSet.setFilter("codeLv1 =="+"'"+vsCmbVal+"'");
    
    if(vsCmbVal == "02"){
        app.lookup("cmbRecLv2").enabled = true;
    } else {
        app.lookup("cmbRecLv2").enabled = false;
    }
    app.lookup("dsReceiptLv4").setFilter("codeLv1 =="+"'"+vsCmbVal+"'");
    vcCmbSub.selectItem(0);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRecLv2SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var vsCmbVal1 = app.lookup("cmbRecLv1").value;
    var vsCmbVal2 = app.lookup("cmbRecLv2").value;
    var vcCmbSub  = app.lookup("cmbRecLv3");
    var vsDataSet = app.lookup("dsReceiptLv3");
    var cmbFilter = vsDataSet.setFilter("codeLv2 =="+"'"+vsCmbVal2+"'");
    
    if(vsCmbVal2 == "0202"){
        app.lookup("cmbRecLv3").enabled = true;
    } else {
        app.lookup("cmbRecLv3").enabled = false;
    }
    app.lookup("dsReceiptLv4").setFilter("codeLv1 =="+"'"+vsCmbVal1+"'"+"&&codeLv2 =="+"'"+vsCmbVal2+"'");
    vcCmbSub.selectItem(0);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRecLv3SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var vsCmbVal1 = app.lookup("cmbRecLv1").value;
    var vsCmbVal2 = app.lookup("cmbRecLv2").value;
    var vsCmbVal3 = app.lookup("cmbRecLv3").value;
    var vcCmbSub  = app.lookup("cmbRecLv4");
    var vsDataSet = app.lookup("dsReceiptLv4");
    var cmbFilter = vsDataSet.setFilter("codeLv1 =="+"'"+vsCmbVal1+"'"+"&&codeLv2 =="+"'"+vsCmbVal2+"'"+"&&codeLv3 =="+"'"+vsCmbVal3+"'");
    vcCmbSub.selectItem(0);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    //조회되었습니다.
    util.Msg.notify(app, "INF-M001");
    
}

///* 2022-04-18 Load 할 때마다 SysCode 추출*/
//    
//    var voMainAppIns = app.getRootAppInstance();
//
//    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value;
//    console.log(vsSysCode);

/*2002-03-17 KWON.MIN.SEO*/
// 시스템기관 콤보박스를 누르면 해당 고유 업무 사례대상자접수(각 업무시스템)으로 이동함.
 /* 
 * 루트 컨테이너에서 mouseup 이벤트 발생 시 호출.
 * 사용자가 컨트롤 위에 포인터를 위치한 상태로 마우스 버튼을 뗄 때 발생하는 이벤트.
 */
function onBodyMouseup(e){
    var group = e.control;
    
    
    var voMainAppIns = app.getRootAppInstance();

    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value;
    console.log(vsSysCode);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdCaseTrprRcptListRowDblclick(e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    var vnRowData = grdList.getSelectedRow().getRowData();
    
    var voMainAppIns = app.getRootAppInstance();

    var vsSysCode = voMainAppIns.lookup("cmbUserWork").value;
    
    if(vsSysCode ==150){
    util.openMainMenu(app, "app/csems/entranceManage/manageStudent", "사례대상자접수(드림마을)", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
            });
        }
    });
  }
    else if(vsSysCode ==149){
    util.openMainMenu(app, "app/csems/entranceManage/manageStudent", "사례대상자접수(디딤센터)", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
            });
        }
    });
  }
  
  else {
      util.openMainMenu(app, "app/itgcm/bas/itgcm_sc_bas_31", "사례대상자접수", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
            });
        }
    });
      
  }
}


/*
 * "승인처리" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    util.Msg.alert(app, "선택하신 내역이 승인처리 되었습니다.", null, function(){}, "승인처리");
    
}

/*
 * "사례대상자접수" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(e){
    var btn3 = e.control;
    
    util.openMainMenu(app, "app/itgcm/bas/itgcm_sc_bas_31", "사례대상자접수 상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }        
    });
    
    
}
