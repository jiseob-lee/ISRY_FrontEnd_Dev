/************************************************
 * @파일명 : evlCnsttn_reg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 11. 오후 4:07:37
 * @수정로그 : 
 * [일자, 수정자] 내용
 * - 수정 : 2022. 6. 15. Cha.Yoon.Hee 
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
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grp2")) return false;
    
    var voInitValue = app.getHostProperty("initValue");    
    console.log("1111:::::::::::::::" + voInitValue["mode"]);
    
    if(voInitValue["mode"] == "I"){
        // 저장 서브미션 호출
        util.Submit.send(app, "subEvlCnsttnInsert", function(pbSuccess){
            if(pbSuccess){
                app.close({type : "save"});
                util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
            }
        });
        
    }else if(voInitValue["mode"] == "U"){
        // 저장 서브미션 호출
        util.Submit.send(app, "subEvlCnsttnUpdate", function(pbSuccess){
            if(pbSuccess){
                util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
            }
        });            
    }

}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    var voInitValue = app.getHostProperty("initValue");
    
    var vcGrp2Layout = app.lookup("grp2").getLayout();
    
    if (voInitValue["mode"] === "U") {
        
//        vcGrp2Layout.setRowVisible(5, true);
//        vcGrp2Layout.setRowVisible(6, true);
//        vcGrp2Layout.setRowVisible(7, true);
//        vcGrp2Layout.setRowVisible(8, true);
        
    } else if (voInitValue["mode"] === "I") {
        vcGrp2Layout.setRowVisible(5, false);
        vcGrp2Layout.setRowVisible(6, false);
        vcGrp2Layout.setRowVisible(7, false);
        vcGrp2Layout.setRowVisible(8, false);
    }
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    console.log("voInitValue 000 ::::: " + voInitValue["mode"]);
    
    app.lookup("cmbEvlYr").value = moment().format('YYYY');
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'), moment().add(-5, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'), moment().add(-4, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'), moment().add(-3, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'), moment().add(-2, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'), moment().add(-1, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().format('YYYY'), moment().format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'), moment().add(1, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'), moment().add(2, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'), moment().add(3, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'), moment().add(4, "year").format('YYYY')));
    app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'), moment().add(5, "year").format('YYYY')));
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            if (voInitValue["mode"] == "U") {
                
                var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("RLVT_YR", voInitValue["RLVT_YR"]); // 해당년도
                dmSearch.setValue("EVL_GROUP_SE_CD", voInitValue["EVL_GROUP_SE_CD"]); // 평가그룹    
                dmSearch.setValue("EVL_TME_SE_CD", voInitValue["EVL_TME_SE_CD"]); // 회차선택
                dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]); // 평가지관리일련번호
                
                console.log("voInitValue 111 ::::: " + voInitValue["mode"]);
                console.log("voInitValue 222 ::::: " + voInitValue["RLVT_YR"]);
                console.log("voInitValue 333 ::::: " + voInitValue["EVL_GROUP_SE_CD"]);
                console.log("voInitValue 444 ::::: " + voInitValue["EVL_TME_SE_CD"]);
                console.log("voInitValue 555 ::::: " + voInitValue["EVFO_MNG_SN"]);
                
                // 조회 서브미션 호출
                util.Submit.send(app, "subEvlCnsttnUpdateInq", function(pbSuccess) {
                    if (pbSuccess) {
                        //                console.log("결과 111 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("RLVT_YR"));
                        //                console.log("결과 222 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("EVL_GROUP_SE_CD"));
                        //                console.log("결과 333 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("EVL_TME_SE_CD"));
                        //                console.log("결과 444 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("BGNG_YMD"));
                        //                console.log("결과 555 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("PRVSON_NM"));
                        //                console.log("결과 666::::: " + app.lookup("dmEvlCnsttnReg").getValue("CHTT_WGHTVA_VALUE"));                
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");
                        
                        var vmEvlInfo = app.lookup("dmEvlCnsttnReg");
                        
                        console.log(vmEvlInfo.getValue("PRVSON_NM"));
                        
                        var arrayPrvson = vmEvlInfo.getValue("PRVSON_NM").split(',');
                        console.log(arrayPrvson);
                        
                        var vcGrp2Layout = app.lookup("grp2").getLayout();
                        
                        arrayPrvson.forEach(function(item) {
                            
                            switch (item) {
                                case "01":
                                    vcGrp2Layout.setRowVisible(5, true);
                                    break;
                                    
                                case "02":
                                    vcGrp2Layout.setRowVisible(6, true);
                                    break;
                                    
                                case "03":
                                    vcGrp2Layout.setRowVisible(7, true);
                                    break;
                                    
                                case "04":
                                    vcGrp2Layout.setRowVisible(8, true);
                                    break;
                                    
                            }
                            
                        })
                        
                        util.Control.redraw(app, "grp2");
                    }
                });
                
            }
        }
    });
    
/*
 *     if(voInitValue["mode"] == "I"){ // 등록
 *         app.lookup("cmbEvlYr").value = moment().format('YYYY');    
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
 *         
 *         // 조회 서브미션 호출
 *         util.Submit.send(app, "subOnload", function(pbSuccess){
 *             if(pbSuccess){
 *     //            app.lookup("cmbEvlTme").selectItem(0);
 *             }
 *         });
 *     }else if(voInitValue["mode"] == "U"){ 
 *         
 *         app.lookup("cmbEvlYr").value = moment().format('YYYY');    
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
 *         app.lookup("cmbEvlYr").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
 *         
 *         // 조회 서브미션 호출
 *         util.Submit.send(app, "subOnload", function(pbSuccess){
 *             if(pbSuccess){
 *             }
 *         });
 * 
 *         var dmSearch = app.lookup("dmSearch");    
 *         dmSearch.setValue("RLVT_YR", voInitValue["RLVT_YR"]);                   // 해당년도
 *         dmSearch.setValue("EVL_GROUP_SE_CD", voInitValue["EVL_GROUP_SE_CD"]);   // 평가그룹    
 *         dmSearch.setValue("EVL_TME_SE_CD", voInitValue["EVL_TME_SE_CD"]);       // 회차선택
 *         dmSearch.setValue("EVFO_MNG_SN", voInitValue["EVFO_MNG_SN"]);           // 평가지관리일련번호
 *         
 *         console.log("voInitValue 111 ::::: " + voInitValue["mode"]);
 *         console.log("voInitValue 222 ::::: " + voInitValue["RLVT_YR"]);
 *         console.log("voInitValue 333 ::::: " + voInitValue["EVL_GROUP_SE_CD"]);
 *         console.log("voInitValue 444 ::::: " + voInitValue["EVL_TME_SE_CD"]);
 *         console.log("voInitValue 555 ::::: " + voInitValue["EVFO_MNG_SN"]);
 * 
 *         // 조회 서브미션 호출
 *         util.Submit.send(app, "subEvlCnsttnUpdateInq", function(pbSuccess){
 *             if(pbSuccess){
 * //                console.log("결과 111 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("RLVT_YR"));
 * //                console.log("결과 222 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("EVL_GROUP_SE_CD"));
 * //                console.log("결과 333 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("EVL_TME_SE_CD"));
 * //                console.log("결과 444 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("BGNG_YMD"));
 * //                console.log("결과 555 ::::: " + app.lookup("dmEvlCnsttnReg").getValue("PRVSON_NM"));
 * //                console.log("결과 666::::: " + app.lookup("dmEvlCnsttnReg").getValue("CHTT_WGHTVA_VALUE"));                
 *                 //조회되었습니다.
 *                 util.Msg.notify(app, "INF-M001");
 *                 
 *                 var vmEvlInfo = app.lookup("dmEvlCnsttnReg");
 *                 
 *                 console.log(vmEvlInfo.getValue("PRVSON_NM"));
 *                 
 *                 var arrayPrvson = vmEvlInfo.getValue("PRVSON_NM").split(',');
 *                 console.log(arrayPrvson);
 *                 
 *                 var vcGrp2Layout = app.lookup("grp2").getLayout();
 *         
 *                 arrayPrvson.forEach(function(item){
 *                     
 *                     switch (item) {
 *                         case "01" :
 *                         vcGrp2Layout.setRowVisible(5, true);
 *                         break;
 *                         
 *                         case "02" :
 *                         vcGrp2Layout.setRowVisible(6, true);
 *                         break;
 *                         
 *                         case "03" :
 *                         vcGrp2Layout.setRowVisible(7, true);
 *                         break;
 *                         
 *                         case "04" :
 *                         vcGrp2Layout.setRowVisible(8, true);
 *                         break;
 *                         
 *                     }
 *                     
 *                 })
 *                 
 *                 util.Control.redraw(app, "grp2");
 *             }
 *         }); 
 *         
 *     }
 */
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 닫기버튼
 */
function onBtn2Click( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    app.close({type : "close"});
}


/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.CheckBoxGroup
     */
    
    var voInitValue = app.getHostProperty("initValue");
    console.log("체크박스 ::::: " + voInitValue["mode"]);
    
    var cbg1 = e.control;
    
    var chkval = app.lookup("cbgEvlPrvson");
    var vcGrp2Layout = app.lookup("grp2").getLayout();
    
    var chkval1 = chkval.isSelectedByValue("01");
    var chkval2 = chkval.isSelectedByValue("02");
    var chkval3 = chkval.isSelectedByValue("03");
    var chkval4 = chkval.isSelectedByValue("04");
    
    if(chkval1 == true){
        vcGrp2Layout.setRowVisible(5, true);
    } else{
        vcGrp2Layout.setRowVisible(5, false);
    }
    
    if(chkval2 == true){
        vcGrp2Layout.setRowVisible(6, true);
    } else{
        vcGrp2Layout.setRowVisible(6, false);
    }
    if(chkval3 == true){
        vcGrp2Layout.setRowVisible(7, true);
    } else{
        vcGrp2Layout.setRowVisible(7, false);
    }
    if(chkval4 == true){
        vcGrp2Layout.setRowVisible(8, true);
    } else{
        vcGrp2Layout.setRowVisible(8, false);
    }
}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장 버튼
 */
function onBtn1Click(e){
    var btn1 = e.control;
    console.log("저장버튼 클릭 시작 :::::" );
    
    if(app.lookup("cbgEvlPrvson") == "") {
        util.Msg.notify(app, "INF-M000", "평가항목을 선택해주세요.");
        return;
    }
//    if(app.lookup("ipbChttRfltRate") == "" && app.lookup("ipbNtabrdRfltRate") == "" && app.lookup("ipbMsngrRfltRate") == "" && app.lookup("ipbPrfmncRfltRate") == "") {
//        util.Msg.notify(app, "INF-M000", "반영비율을 입력해주세요.");
//        return;
//    }
    
    doSave();
    
}