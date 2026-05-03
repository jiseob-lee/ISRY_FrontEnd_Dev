/************************************************
 * @파일명 : OrganizationDetailManage1_2.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 2. 7. 오후 5:54:41
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var atfino = "";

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

    //var voInitValue = app.getHostProperty("initValue");
    
    //if(voInitValue){
        //util.Control.redraw(app, paCtlId);
    //}
    
        
    var initValue =  app.getHostProperty("initValue");
    var dmOrgCode = app.lookup("dmOrgCode");
    dmOrgCode.setValue("orgCode", initValue.orgCode);

    //var cmb1 = app.lookup("cmb1");
    var cmb2 = app.lookup("cmb2");
    //var cmb4 = app.lookup("cmb4");
    //var cmb11 = app.lookup("cmb11");
    //var cmb12 = app.lookup("cmb12");
    
    //cmb1.value = "";
    cmb2.value = "";
    //cmb4.value = "";
    //cmb11.value = "";
    //cmb12.value = "";
    
    util.Submit.send(app, "subOrganizationDetail", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            
            if (dmOrgDetail.getValue("INST_NO") == null || dmOrgDetail.getValue("INST_NO") == "") {
                dmOrgDetail.setValue("INST_NO", dmOrgCode.getValue("orgCode"));
            }
            
            //console.log(dmOrgDetail.getDatas());
            //alert(dmOrgDetail.getValue("INST_NM"));
            
    
            var comboBox_1 = app.lookup("cmb6");
            
            var dsAddrArea = app.lookup("dsAddrArea");
            var arr = dsAddrArea.getRowDataRanged();
            //console.log(arr);
            for (var i=0; i < arr.length; i++) {
                //console.log(arr[i]["CTPV_SGG_CD"]);
                comboBox_1.addItem(new cpr.controls.Item(
                    (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                ));
            }
            
            if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
                comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
            }
            
            var cmb5 = app.lookup("cmb5");
            if (cmb5.value == null || cmb5.value == "") {
                cmb5.value = "0";
            }
            
            //var cmb4 = app.lookup("cmb4");
            //if (cmb4.value == null || cmb4.value == "") {
                //cmb4.value = "N";
            //}
            
            
            var unitCode = dmOrgDetail.getValue("UNIT_CODE");
            
            //if (unitCode.indexOf(",4,") > -1 || unitCode.indexOf(",5,") > -1 || unitCode.indexOf(",6,") > -1) {
            if (unitCode != null && (unitCode == "U04" || unitCode == "U05" || unitCode == "U06")) {
                util.Tab.setVisibleTabItem(app, "tab1", 2, true);
            } else {
                util.Tab.setVisibleTabItem(app, "tab1", 2, false);
            }
            
            //if (unitCode.indexOf(",9,") > -1) {
            if (unitCode != null && unitCode == "U09") {
                util.Tab.setVisibleTabItem(app, "tab1", 3, true);
            } else {
                util.Tab.setVisibleTabItem(app, "tab1", 3, false);
            }
            
            //console.log("APRV_YN", dmOrgDetail.getValue("APRV_YN"));
            //console.log("dmOrgDetail", dmOrgDetail.getDatas());
            
            app.lookup("tab1").redraw();
            
            
            // 첨부 파일
            var atfino = dmOrgDetail.getValue("ATFINO");
            
            console.log("atfino 1", atfino);
            
            
            var cmnSingleFileUpload1 = app.lookup("cmnsinglefileupload1");
            var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload2");
            var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
            var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload4");
            var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload5");
            var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload6");
            var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload7");
            var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload8");
            var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload9");
            var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload10");
            var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload11");
            
            cmnSingleFileUpload1.setAppProperty("atcmflClNm", "1");
            cmnSingleFileUpload2.setAppProperty("atcmflClNm", "2");
            cmnSingleFileUpload3.setAppProperty("atcmflClNm", "3");
            cmnSingleFileUpload4.setAppProperty("atcmflClNm", "4");
            cmnSingleFileUpload5.setAppProperty("atcmflClNm", "5");
            cmnSingleFileUpload6.setAppProperty("atcmflClNm", "6");
            cmnSingleFileUpload7.setAppProperty("atcmflClNm", "7");
            cmnSingleFileUpload8.setAppProperty("atcmflClNm", "8");
            cmnSingleFileUpload9.setAppProperty("atcmflClNm", "9");
            cmnSingleFileUpload10.setAppProperty("atcmflClNm", "10");
            cmnSingleFileUpload11.setAppProperty("atcmflClNm", "11");
            
            
            if (atfino != null && atfino != "") {
                cmnSingleFileUpload1.setAppProperty("atfino", atfino);
                cmnSingleFileUpload2.setAppProperty("atfino", atfino);
                cmnSingleFileUpload3.setAppProperty("atfino", atfino);
                cmnSingleFileUpload4.setAppProperty("atfino", atfino);
                cmnSingleFileUpload5.setAppProperty("atfino", atfino);
                cmnSingleFileUpload6.setAppProperty("atfino", atfino);
                cmnSingleFileUpload7.setAppProperty("atfino", atfino);
                cmnSingleFileUpload8.setAppProperty("atfino", atfino);
                cmnSingleFileUpload9.setAppProperty("atfino", atfino);
                cmnSingleFileUpload10.setAppProperty("atfino", atfino);
                cmnSingleFileUpload11.setAppProperty("atfino", atfino);
                
                cmnSingleFileUpload1.callAppMethod("getFiles");
                cmnSingleFileUpload2.callAppMethod("getFiles");
                cmnSingleFileUpload3.callAppMethod("getFiles");
                cmnSingleFileUpload4.callAppMethod("getFiles");
                cmnSingleFileUpload5.callAppMethod("getFiles");
                cmnSingleFileUpload6.callAppMethod("getFiles");
                cmnSingleFileUpload7.callAppMethod("getFiles");
                cmnSingleFileUpload8.callAppMethod("getFiles");
                cmnSingleFileUpload9.callAppMethod("getFiles");
                cmnSingleFileUpload10.callAppMethod("getFiles");
                cmnSingleFileUpload11.callAppMethod("getFiles");
            }
            
        }
    });

    //util.Tab.setVisibleTabItem(app, "tab1", 2, false);
    //util.Tab.setVisibleTabItem(app, "tab1", 3, false);
}



/*
 * "선택하기" 아웃풋(opt27)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt27Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var opt27 = e.control;
    
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var orgCode = dmOrgDetail.getValue("INST_NO");
    var orgName = dmOrgDetail.getValue("INST_NM");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationUnitSystem", "기관 단위 시스템 관리", 435, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        //console.log("dialog.returnValue", dialog.returnValue);
        var returnValue = dialog.returnValue;
        
        util.Submit.send(app, "subOrganizationDetail", function(pbSuccess) {
            if (pbSuccess) {
                
                //var unitCode = dmOrgDetail.getValue("UNIT_CODE");
                
                if (returnValue != null) {
                    
                    var tmpArr = returnValue.indexOf("|") > -1 ? returnValue.split("|") : new Array(3);
                    var unitCode = tmpArr[0];
                    var unitName = tmpArr[1];
                    var unitCount = tmpArr[2];
                    
                    dmOrgDetail.setValue("UNIT_NM", unitName);
                    dmOrgDetail.setValue("UNIT_COUNT", Number(unitCount));
                    
                    if (unitCode.indexOf(",4,") > -1 || unitCode.indexOf(",5,") > -1 || unitCode.indexOf(",6,") > -1) {
                        util.Tab.setVisibleTabItem(app, "tab1", 2, true);
                    } else {
                        util.Tab.setVisibleTabItem(app, "tab1", 2, false);
                    }
                    
                    if (unitCode.indexOf(",9,") > -1) {
                        util.Tab.setVisibleTabItem(app, "tab1", 3, true);
                    } else {
                        util.Tab.setVisibleTabItem(app, "tab1", 3, false);
                    }
                }
                app.lookup("tab1").redraw();
            }
        });
        
    }, {"orgCode" : orgCode, "orgName" : orgName});
    
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr3Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var searchinputAddr3 = e.control;
    
    return;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("searchinputAddr3");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail3");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno3");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
        }
    });
    
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var searchinputAddr = e.control;
    
    return;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            var cmb4 = app.lookup("cmb6");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    var dmOrgDetail = app.lookup("dmOrgDetail");
    atfino = dmOrgDetail.getValue("ATFINO");
    
    console.log("atfino 1", atfino);
    
    var dsAttcFileNo = app.lookup("dsAttcFileNo");
    var dmParam = app.lookup("dmParam");
    
    var cmnSingleFileUpload1 = app.lookup("cmnsinglefileupload1");
    var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload2");
    var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
    var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload4");
    var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload5");
    var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload6");
    var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload7");
    var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload8");
    var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload9");
    var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload10");
    var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload11");
    
    //var vaFiles = new Array();
    
    //var fileArray = ["fin1", "fin2", "fin3", "fin4", "fin5", "fin6", "fin7", "fin8", "fin9", "fin10", "fin11"];
    //for (var i = 0; i < fileArray.length; i++) {
        //var fin = app.lookup(fileArray[i]);
        //if (fin != null && fin.value != null && fin.value != "") {
            //vaFiles.push(fin.file);
            //dsAttcFileNo.addRowData({"attcFileNo" : dmParam.getValue("strAttcFileNo" + (i + 1))});
        //}
    //}
    
    
    //cmnMultifileUpload1.callAppMethod("getText"); 
    
    //cmnMultifileUpload1.callAppMethod("send", test);
    //cmnSingleFileUpload1.setAppProperty("atcmflClNm", "1");
    
    cmnSingleFileUpload1.send(test1);
    //cmnSingleFileUpload1.callAppMethod("send", test);
    
    /*
    cmnSingleFileUpload2.callAppMethod("send", test);
    cmnSingleFileUpload3.callAppMethod("send", test);
    cmnSingleFileUpload4.callAppMethod("send", test);
    cmnSingleFileUpload5.callAppMethod("send", test);
    cmnSingleFileUpload6.callAppMethod("send", test);
    cmnSingleFileUpload7.callAppMethod("send", test);
    cmnSingleFileUpload8.callAppMethod("send", test);
    cmnSingleFileUpload9.callAppMethod("send", test);
    cmnSingleFileUpload10.callAppMethod("send", test);
    cmnSingleFileUpload11.callAppMethod("send", test);
    */
    
    //util.Submit.addFileParameter(app, "subSaveOrganizationDetail", vaFiles);
    
    //util.Submit.send(app, "subSaveOrganizationDetail", function(pbSuccess) {
        //if (pbSuccess) {
            //app.lookup("cmbUserWork").selectItem(0);
            //util.Control.redraw(app, ["grp1"]);
            //alert("저장되었습니다.");
            
            //app.close();
        //}
    //});
}

function test1() {

    var cmnSingleFileUpload1 = app.lookup("cmnsinglefileupload1");
    var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload2");

    var newAtfino = cmnSingleFileUpload1.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    cmnSingleFileUpload2.callAppMethod("send", test2);
}

function setAtfino(newAtfino) {
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var cmnSingleFileUpload1 = app.lookup("cmnsinglefileupload1");
    var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload2");
    var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
    var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload4");
    var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload5");
    var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload6");
    var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload7");
    var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload8");
    var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload9");
    var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload10");
    var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload11");
    
    if (atfino != newAtfino) {
        atfino = newAtfino;
        dmOrgDetail.setValue("ATFINO", atfino);
        
        cmnSingleFileUpload1.setAppProperty("atfino", atfino);
        cmnSingleFileUpload2.setAppProperty("atfino", atfino);
        cmnSingleFileUpload3.setAppProperty("atfino", atfino);
        cmnSingleFileUpload4.setAppProperty("atfino", atfino);
        cmnSingleFileUpload5.setAppProperty("atfino", atfino);
        cmnSingleFileUpload6.setAppProperty("atfino", atfino);
        cmnSingleFileUpload7.setAppProperty("atfino", atfino);
        cmnSingleFileUpload8.setAppProperty("atfino", atfino);
        cmnSingleFileUpload9.setAppProperty("atfino", atfino);
        cmnSingleFileUpload10.setAppProperty("atfino", atfino);
        cmnSingleFileUpload11.setAppProperty("atfino", atfino);
    }
}

function test2() {
    var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload2.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
    cmnSingleFileUpload3.callAppMethod("send", test3);
}
function test3() {
    var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload3.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload4");
    cmnSingleFileUpload4.callAppMethod("send", test4);
}
function test4() {
    var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload4.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload5");
    cmnSingleFileUpload5.callAppMethod("send", test5);
}
function test5() {
    var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload5.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload6");
    cmnSingleFileUpload6.callAppMethod("send", test6);
}
function test6() {
    var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload6.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload7");
    cmnSingleFileUpload7.callAppMethod("send", test7);
}
function test7() {
    var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload7.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload8");
    cmnSingleFileUpload8.callAppMethod("send", test8);
}
function test8() {
    var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload8.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload9");
    cmnSingleFileUpload9.callAppMethod("send", test9);
}
function test9() {
    var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload9.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload10");
    cmnSingleFileUpload10.callAppMethod("send", test10);
}
function test10() {
    var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload10.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload11");
    cmnSingleFileUpload11.callAppMethod("send", test11);
}

function test11() {
    var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload3");
    var newAtfino = cmnSingleFileUpload11.getAppProperty("atfino");
    setAtfino(newAtfino);
    
    util.Submit.send(app, "subSaveOrganizationDetail", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
            //app.close();
        }
    });
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, null, null, null, null);
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){
    var tab1 = e.control;
    
    setTimeout(changeClText, 50);
}

function changeClText() {
    
    //var cmnSingleFileUpload1 = app.lookup("cmnsinglefileupload1");
    //var cmnSingleFileUpload2 = app.lookup("cmnsinglefileupload2");
    //var cmnSingleFileUpload3 = app.lookup("cmnsinglefileupload3");
    //var cmnSingleFileUpload4 = app.lookup("cmnsinglefileupload4");
    //var cmnSingleFileUpload5 = app.lookup("cmnsinglefileupload5");
    //var cmnSingleFileUpload6 = app.lookup("cmnsinglefileupload6");
    //var cmnSingleFileUpload7 = app.lookup("cmnsinglefileupload7");
    //var cmnSingleFileUpload8 = app.lookup("cmnsinglefileupload8");
    //var cmnSingleFileUpload9 = app.lookup("cmnsinglefileupload9");
    //var cmnSingleFileUpload10 = app.lookup("cmnsinglefileupload10");
    //var cmnSingleFileUpload11 = app.lookup("cmnsinglefileupload11");    
    
    //cmnSingleFileUpload1.changeClText();
    //cmnSingleFileUpload2.changeClText();
    //cmnSingleFileUpload3.changeClText();
    //cmnSingleFileUpload4.changeClText();
    //cmnSingleFileUpload5.changeClText();
    //cmnSingleFileUpload6.changeClText();
    //cmnSingleFileUpload7.changeClText();
    //cmnSingleFileUpload8.changeClText();
    //cmnSingleFileUpload9.changeClText();
    //cmnSingleFileUpload10.changeClText();
    //cmnSingleFileUpload11.changeClText();
}
