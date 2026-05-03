/************************************************
 * @파일명 : BulkPersonalInfoDownload.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 2. 28. 오후 5:15:29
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
    
    if (voInitValue) {
        
        var dmParam = app.lookup("dmParam");
        
        var profile = util.Auth.getUserInfo(app, "PROFILE"); // 서버 PROFILE
        
        if (profile == "real1" || profile == "real2") {
            dmParam.setValue("smsToken2", voInitValue["smsToken2"]);
        } else {
            dmParam.setValue("smsToken2", "123456");
        }
        
        dmParam.setValue("EXCEL_FILE_NM", voInitValue["exportTitle"]);
        
        /*
         * 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        util.Control.redraw(app, ["ipb1"]);
        
        app.lookup("txa1").enabled = true;
        
        
        /** @type cpr.controls.Grid */
        var vcGrid = voInitValue["vcGrid"];
        
        var mobile = {"headerTitle": new Array(), "vsColNm": new Array(), "COUNT": 0};
        var wired = {"headerTitle": new Array(), "vsColNm": new Array(), "COUNT": 0};
        var email = {"headerTitle": new Array(), "vsColNm": new Array(), "COUNT": 0};
        var rrno = {"headerTitle": new Array(), "vsColNm": new Array(), "COUNT": 0};
        
        if (vcGrid.header != null) {
            // 개인정보 항목 카운트
            vcGrid.header.getCellIndices().forEach(function(idx) {
                //var ctrl = vcGrid.detail.getControl(idx);
                var headerTitle = vcGrid.header.getColumn(idx).getText();
                var vsColNm = vcGrid.detail.getColumn(idx) ? vcGrid.detail.getColumn(idx).columnName : "";
                var visible = vcGrid.detail.getColumn(idx) ? vcGrid.detail.getColumn(idx).visible : true;
                //console.log(idx, "headerTitle", headerTitle, "vsColNm", vsColNm, "visible", visible);
                if (visible) {
                    if (headerTitle != null) {
                        if (headerTitle.indexOf("휴대") > -1 || headerTitle.indexOf("폰") > -1) {
                            mobile["headerTitle"].push(headerTitle);
                            mobile["vsColNm"].push(vsColNm);
                            //mobile["COUNT"] = 0;
                        } else if (headerTitle.indexOf("전화") > -1) {
                            //wired = {"headerTitle": headerTitle, "vsColNm": vsColNm, "COUNT": 0};
                            wired["headerTitle"].push(headerTitle);
                            wired["vsColNm"].push(vsColNm);
                            //wired["COUNT"] = 0;
                        } else if (headerTitle.indexOf("메일") > -1 || headerTitle.indexOf("매일") > -1) {
                            //email = {"headerTitle": headerTitle, "vsColNm": vsColNm, "COUNT": 0};
                            email["headerTitle"].push(headerTitle);
                            email["vsColNm"].push(vsColNm);
                            //email["COUNT"] = 0;
                        } else if (headerTitle.indexOf("주민") > -1) {
                            //rrno = {"headerTitle": headerTitle, "vsColNm": vsColNm, "COUNT": 0};
                            rrno["headerTitle"].push(headerTitle);
                            rrno["vsColNm"].push(vsColNm);
                            //rrno["COUNT"] = 0;
                        }
                    }
                }
                ;
            });
        
            
            //console.log("mobile", mobile);
            //console.log("wired", wired);
            //console.log("email", email);
            
            var keys = null;
            
            for (var i=0; i < vcGrid.getRowCount(); i++) {
    
                var row = vcGrid.getRow(i).getRowData();
                
                if (keys == null) {
                    keys = Object.keys(row);
                    //console.log("keys", keys);
                }
                
                for (var j=0; j < keys.length; j++) {
                    //var row = vcGrid.getRow(i).getValue();
                    if (mobile["vsColNm"].length > 0) {
                        if (mobile["vsColNm"].indexOf(keys[j]) > -1) {
                            if (!(row[keys[j]] == null || row[keys[j]].trim() == "")) {
                                mobile["COUNT"]++;
                            }
                        }
                    }
                    if (wired["vsColNm"].length > 0) {
                        //if (!(row[wired["vsColNm"]] == null || row[wired["vsColNm"]].trim() == "")) {
                        if (wired["vsColNm"].indexOf(keys[j]) > -1) {
                            if (!(row[keys[j]] == null || row[keys[j]].trim() == "")) {
                                wired["COUNT"]++;
                            }
                        }
                    }
                    if (email["vsColNm"].length > 0) {
                        //if (!(row[email["vsColNm"]] == null || row[email["vsColNm"]].trim() == "")) {
                        if (email["vsColNm"].indexOf(keys[j]) > -1) {
                            if (!(row[keys[j]] == null || row[keys[j]].trim() == "")) {
                                email["COUNT"]++;
                            }
                        }
                    }
                    if (rrno["vsColNm"].length > 0) {
                        //if (!(row[rrno["vsColNm"]] == null || row[rrno["vsColNm"]].trim() == "")) {
                        if (rrno["vsColNm"].indexOf(keys[j]) > -1) {
                            if (!(row[keys[j]] == null || row[keys[j]].trim() == "")) {
                                rrno["COUNT"]++;
                            }
                        }
                    }
                }
                
                //console.log("row", row);
            }
        
        }
        
        //console.log("mobile", mobile);
        //console.log("wired", wired);
        //console.log("email", email);
        
        dmParam.setValue("MOBILE_COUNT", mobile["vsColNm"].length == 0 ? null : mobile["COUNT"]);
        dmParam.setValue("WIRED_COUNT", wired["vsColNm"].length == 0 ? null : wired["COUNT"]);
        dmParam.setValue("EMAIL_COUNT", email["vsColNm"].length == 0 ? null : email["COUNT"]);
        dmParam.setValue("RRNO_COUNT", rrno["vsColNm"].length == 0 ? null : rrno["COUNT"]);
        dmParam.setValue("TOTAL_ROW_COUNT", vcGrid.getRowCount());
    }
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
    	if (pbSuccess) {
    				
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
 * "입력" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnRevise = e.control;
    
    var dmParam = app.lookup("dmParam");
    
    if (ValueUtil.isNull(dmParam.getValue("smsToken2")) || dmParam.getValue("smsToken2").trim() == "") {
        util.Msg.alert(app, "인증 토큰값을 입력해주시기 바랍니다.");
        return;
    }
    
    if (ValueUtil.isNull(dmParam.getValue("DWNLD_CS_SE_CD")) || dmParam.getValue("DWNLD_CS_SE_CD").trim() == "") {
        util.Msg.alert(app, "다운로드 사유를 선택해주시기 바랍니다.");
        return;
    }
    
    if (ValueUtil.isNull(dmParam.getValue("DWNLD_CS_CN")) || dmParam.getValue("DWNLD_CS_CN").trim() == "") {
        util.Msg.alert(app, "다운로드 사유를 입력해주시기 바랍니다.");
        return;
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmCheckResult = app.lookup("dmCheckResult");
            
            if (dmCheckResult.getValue("checkResult") == "1") {
                var fileType = dmParam.getValue("EXCEL_FILE_NM").indexOf("(CSV)") > -1 ? "CSV" : "엑셀";
                util.Msg.alert(app, "다운로드 사유가 저장되었습니다.\n" + fileType + " 파일이 다운로드 됩니다.", null, function(){
					 app.close("SUCCESS");
				 });
            } else {
                util.Msg.alert(app, "SMS 인증번호가 일치하지 않습니다.");
            }
            
            //doList("save");
        }
    });
}
